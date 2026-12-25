import { ErgoAddress, Network } from "@fleet-sdk/core"
import { NextResponse } from "next/server"
import { faucetConfigured, faucetEnabled } from "@/lib/dev-services/faucet"
import { readJsonObject, RequestBodyError } from "@/lib/http/read-json"
import { clientKey, createRateLimiter, retryAfterSeconds } from "@/lib/rate-limit"
import { parseServiceUrl } from "@/lib/security/service-url"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const MAX_BODY_BYTES = 8 * 1024
const WINDOW_MS = 60 * 60 * 1000
const MAX_REQUESTS_PER_WINDOW = 2
const PUBLIC_TESTNET_FAUCET_URL = "https://testnet.ergofaucet.org/"
const DEFAULT_FAUCET_AMOUNT_NANOERG = BigInt("100000000")
const REQUIRED_BACKEND_ENV = [
  "ERGO_TESTNET_FAUCET_ENABLED=true",
  "ERGO_TESTNET_FAUCET_BACKEND_URL=<dedicated faucet worker>",
  "ERGO_TESTNET_FAUCET_BACKEND_TOKEN=<shared secret>",
  "ERGO_TESTNET_FAUCET_TURNSTILE_SECRET=<optional anti-abuse gate>",
] as const
const checkRateLimit = createRateLimiter({ max: MAX_REQUESTS_PER_WINDOW, windowMs: WINDOW_MS })

export async function GET() {
  try {
    return NextResponse.json(faucetDescriptor(), {
      headers: { "Cache-Control": "s-maxage=30, stale-while-revalidate=60" },
    })
  } catch (error) {
    return jsonError(500, "Faucet descriptor failed.", {
      cause: error instanceof Error ? error.message : "unknown",
      fallback_url: PUBLIC_TESTNET_FAUCET_URL,
    })
  }
}

export async function POST(req: Request) {
  try {
    let body: Record<string, unknown>
    try {
      body = await readJsonObject(req, MAX_BODY_BYTES)
    } catch (error) {
      if (!(error instanceof RequestBodyError)) throw error
      return jsonError(error.status, error.message, faucetUnavailableExtras())
    }

    const address = typeof body.address === "string" ? body.address.trim() : ""
    const inspected = inspectTestnetAddress(address)
    if (!inspected.ok) {
      return jsonError(400, inspected.error, { address: address.slice(0, 200), ...faucetUnavailableExtras() })
    }

    if (!faucetEnabled()) {
      return jsonError(503, "Faucet payouts are not enabled yet.", faucetUnavailableExtras())
    }

    const limit = checkRateLimit(clientKey(req))
    if (!limit.allowed) {
      const retryAfter = retryAfterSeconds(limit)
      return jsonError(429, "Faucet rate limit hit. Try again later.", {
        retry_after_seconds: retryAfter,
        ...faucetUnavailableExtras(),
      }, { "Retry-After": String(retryAfter) })
    }

    const turnstile = await verifyTurnstile(body.turnstileToken, req)
    if (!turnstile.ok) {
      return jsonError(403, turnstile.error, faucetUnavailableExtras())
    }

    const backend = readFaucetBackendUrl()
    if (!backend.ok) {
      return jsonError(503, `Faucet backend URL is invalid: ${backend.error}`, faucetUnavailableExtras())
    }

    const amountNanoErg = faucetAmountNanoErg()
    let res: Response
    try {
      res = await fetch(backend.url, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(process.env.ERGO_TESTNET_FAUCET_BACKEND_TOKEN
            ? { authorization: `Bearer ${process.env.ERGO_TESTNET_FAUCET_BACKEND_TOKEN}` }
            : {}),
        },
        body: JSON.stringify({
          address,
          amountNanoErg: amountNanoErg.toString(),
          source: "ergoblockchain.org",
        }),
        signal: AbortSignal.timeout(15_000),
      })
    } catch (error) {
      return jsonError(502, "Faucet backend request failed.", {
        cause: error instanceof Error ? error.message : "network error",
        ...faucetUnavailableExtras(),
      })
    }

    const responseBody = await readBackendResponse(res)

    return NextResponse.json({
      ok: res.ok,
      type: "ergo.testnet_faucet.request.v1",
      status: res.status,
      address,
      network: "testnet",
      amount_nanoerg: amountNanoErg.toString(),
      amount_erg: Number(amountNanoErg) / 1e9,
      backend: responseBody,
      fallback_url: PUBLIC_TESTNET_FAUCET_URL,
    }, {
      status: res.ok ? 200 : 502,
      headers: { "Cache-Control": "no-store" },
    })
  } catch (error) {
    return jsonError(500, "Faucet request failed before payout.", {
      cause: error instanceof Error ? error.message : "unknown",
      ...faucetUnavailableExtras(),
    })
  }
}

function inspectTestnetAddress(address: string): { ok: true } | { ok: false; error: string } {
  if (!address) return { ok: false, error: "address required" }
  if (!ErgoAddress.validate(address)) return { ok: false, error: "invalid Ergo address" }
  const network = ErgoAddress.getNetworkType(address)
  if (network !== Network.Testnet) return { ok: false, error: "faucet only accepts testnet addresses" }
  return { ok: true }
}

async function verifyTurnstile(token: unknown, req: Request): Promise<{ ok: true } | { ok: false; error: string }> {
  const secret = process.env.ERGO_TESTNET_FAUCET_TURNSTILE_SECRET
  if (!secret) return { ok: true }
  if (typeof token !== "string" || !token) return { ok: false, error: "turnstileToken required" }

  const form = new FormData()
  form.set("secret", secret)
  form.set("response", token)
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
  if (ip) form.set("remoteip", ip)

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5_000),
    })
    const data = await res.json() as { success?: boolean }
    return data.success ? { ok: true } : { ok: false, error: "Turnstile verification failed" }
  } catch {
    return { ok: false, error: "Turnstile verification unavailable" }
  }
}

function faucetAmountNanoErg() {
  const raw = process.env.ERGO_TESTNET_FAUCET_AMOUNT_NANOERG ?? "100000000"
  try {
    const amount = BigInt(raw)
    return amount > BigInt(0) ? amount : DEFAULT_FAUCET_AMOUNT_NANOERG
  } catch {
    return DEFAULT_FAUCET_AMOUNT_NANOERG
  }
}

function readFaucetBackendUrl(): { ok: true; url: URL } | { ok: false; error: string } {
  const raw = process.env.ERGO_TESTNET_FAUCET_BACKEND_URL
  if (!raw) return { ok: false, error: "missing" }
  try {
    return { ok: true, url: parseServiceUrl(raw) }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "invalid backend URL" }
  }
}

function jsonError(
  status: number,
  error: string,
  extras?: Record<string, unknown>,
  headers?: Record<string, string>,
) {
  return NextResponse.json({ ok: false, error, ...extras }, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  })
}

async function readBackendResponse(res: Response) {
  const responseText = await res.text()
  if (!responseText) return null
  try {
    return JSON.parse(responseText) as unknown
  } catch {
    return { raw: responseText.slice(0, 1_000) }
  }
}

function faucetDescriptor() {
  const amountNanoErg = faucetAmountNanoErg()
  return {
    ok: true,
    type: "ergo.testnet_faucet.v1",
    enabled: faucetEnabled(),
    configured: faucetConfigured(),
    amount_nanoerg: amountNanoErg.toString(),
    amount_erg: Number(amountNanoErg) / 1e9,
    network: "testnet",
    fallback_url: PUBLIC_TESTNET_FAUCET_URL,
    anti_abuse: {
      turnstile_required: Boolean(process.env.ERGO_TESTNET_FAUCET_TURNSTILE_SECRET),
      hourly_ip_limit: MAX_REQUESTS_PER_WINDOW,
    },
    status: faucetEnabled() ? "ready" : "guarded",
    message: faucetEnabled()
      ? "POST { address, turnstileToken? } to request testnet ERG."
      : "Faucet surface is live, but payouts are disabled until the dedicated backend/wallet is configured.",
    required_env: faucetEnabled() ? [] : REQUIRED_BACKEND_ENV,
    note: faucetEnabled()
      ? "Keep payout limits and backend signing outside the public website runtime."
      : "Keep the payout wallet in a separate backend service, not inside the public website runtime.",
  }
}

function faucetUnavailableExtras() {
  return {
    configured: faucetConfigured(),
    enabled: faucetEnabled(),
    status: faucetEnabled() ? "ready" : "guarded",
    fallback_url: PUBLIC_TESTNET_FAUCET_URL,
    required_env: REQUIRED_BACKEND_ENV,
    note: "Keep the payout wallet in a separate backend service, not inside the public website runtime.",
  }
}
