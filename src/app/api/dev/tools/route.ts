import { ErgoAddress, Network } from "@fleet-sdk/core"
import { blake2b256, hex, utf8 } from "@fleet-sdk/crypto"
import { NextResponse } from "next/server"
import { readJsonObject, RequestBodyError } from "@/lib/http/read-json"
import { clientKey, createRateLimiter, retryAfterSeconds } from "@/lib/rate-limit"
import { explorerBoxUrl, explorerUrl } from "@/lib/sage/explorer/fetch-tx"
import { lookupPublicReceipt } from "@/lib/sage/receipts/lookup"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

type ErgoNetwork = "mainnet" | "testnet"

/** Room for 64,000 characters in any script, JSON escapes included. */
const MAX_BODY_BYTES = 400 * 1024
const checkRateLimit = createRateLimiter({ max: 30, windowMs: 60_000 })

const EXPLORERS: Record<ErgoNetwork, string> = {
  mainnet: "https://api.ergoplatform.com/api/v1",
  testnet: "https://api-testnet.ergoplatform.com/api/v1",
}

export async function POST(req: Request) {
  const limit = checkRateLimit(clientKey(req))
  if (!limit.allowed) {
    return jsonError(429, "Too many requests.", { "Retry-After": String(retryAfterSeconds(limit)) })
  }

  try {
    const body = await readJsonObject(req, MAX_BODY_BYTES)
    const input = typeof body.input === "string" ? body.input : ""
    switch (body.action) {
      case undefined:
        return jsonError(400, "action required")
      case "hash":
        return jsonOk(hashInput(input, body.encoding === "hex" ? "hex" : "utf8"))
      case "address":
        return jsonOk(inspectAddress(input))
      case "box":
      case "tx":
        return jsonOk(await explorerLookup(body.action, readNetwork(body.network), input))
      case "receipt":
        return jsonOk(await receiptLookup(input))
      default:
        return jsonError(400, "Unsupported action.")
    }
  } catch (error) {
    if (error instanceof RequestBodyError) return jsonError(error.status, error.message)
    if (error instanceof ToolInputError) return jsonError(400, error.message)
    return jsonError(502, "tool failed")
  }
}

export async function GET() {
  return jsonOk({
    type: "ergo.dev_tools.v1",
    actions: {
      hash: {
        method: "POST",
        body: { action: "hash", input: "hello", encoding: "utf8" },
      },
      address: {
        method: "POST",
        body: { action: "address", input: "9..." },
      },
      box: {
        method: "POST",
        body: { action: "box", network: "testnet", input: "<64-char-box-id>" },
      },
      tx: {
        method: "POST",
        body: { action: "tx", network: "testnet", input: "<64-char-tx-id>" },
      },
      receipt: {
        method: "POST",
        body: {
          action: "receipt",
          input: "f8752d10a2ece92fbc88065c3b92b94da621ec65943098f43c9e084deb763d81",
        },
      },
    },
  })
}

/** The caller can fix this. Its message is part of the public contract and has translations. */
class ToolInputError extends Error {}

function readNetwork(value: unknown): ErgoNetwork {
  if (value === undefined) return "testnet"
  if (value === "mainnet" || value === "testnet") return value
  throw new ToolInputError("network must be mainnet or testnet")
}

function hashInput(input: string, encoding: "utf8" | "hex") {
  if (input.length > 64_000) throw new ToolInputError("input too large; max 64 KB")

  let bytes: Uint8Array
  if (encoding === "hex") {
    const normalized = input.trim().replace(/^0x/i, "")
    if (!/^[0-9a-f]*$/i.test(normalized) || normalized.length % 2 !== 0) {
      throw new ToolInputError("hex input must have even length and only hex characters")
    }
    bytes = hex.decode(normalized)
  } else {
    bytes = utf8.decode(input)
  }

  return {
    type: "ergo.dev_tool.hash.v1",
    encoding,
    bytes: bytes.length,
    blake2b256: hex.encode(blake2b256(bytes)),
  }
}

function inspectAddress(address: string) {
  const candidate = address.trim()
  if (!candidate) throw new ToolInputError("address required")

  const valid = ErgoAddress.validate(candidate)
  if (!valid) {
    return {
      type: "ergo.dev_tool.address.v1",
      valid: false,
      address: candidate,
      error: "Invalid Ergo address checksum or shape.",
    }
  }

  const decoded = ErgoAddress.decode(candidate)
  return {
    type: "ergo.dev_tool.address.v1",
    valid: true,
    address: candidate,
    network: networkName(decoded.network),
    address_type: addressTypeName(decoded.type),
    ergo_tree: decoded.ergoTree,
    public_keys: decoded.getPublicKeys().map((key) => hex.encode(key)),
  }
}

async function explorerLookup(kind: "box" | "tx", network: ErgoNetwork, id: string) {
  const normalized = id.trim()
  if (!/^[0-9a-f]{64}$/i.test(normalized)) {
    throw new ToolInputError(`${kind === "box" ? "box id" : "tx id"} must be 64-char hex`)
  }

  const path = kind === "box" ? `boxes/${normalized}` : `transactions/${normalized}`
  const url = `${EXPLORERS[network]}/${path}`
  const res = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(5_000),
  })
  const text = await res.text()
  let data: unknown = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { raw: text.slice(0, 1_000) }
  }

  return {
    type: `ergo.dev_tool.${kind}.v1`,
    ok: res.ok,
    status: res.status,
    id: normalized,
    network,
    explorer_url: kind === "box" ? explorerBoxUrl(normalized, network) : explorerUrl(normalized, network),
    data,
  }
}

async function receiptLookup(id: string) {
  const normalized = id.trim()
  if (!/^[a-zA-Z0-9_:-]{8,128}$/.test(normalized)) {
    throw new ToolInputError("receipt id has an invalid shape")
  }
  const res = await lookupPublicReceipt(normalized)
  const data = await res.json()
  return {
    type: "ergo.dev_tool.sage_receipt.v1",
    ok: res.ok,
    status: res.status,
    id: normalized,
    completeness: data?.completeness ?? null,
    receipt_status: data?.status ?? null,
    has_agreement_json: Boolean(data?.accord?.agreement_json),
    has_verification_receipt_json: Boolean(data?.accord?.verification_receipt_json),
    has_settlement_receipt_json: Boolean(data?.accord?.settlement_receipt_json),
    public_receipt_url: data?.public_receipt_url ?? null,
    api_receipt_url: data?.api_receipt_url ?? null,
    data,
  }
}

function networkName(value: Network) {
  return value === Network.Mainnet ? "mainnet" : "testnet"
}

function addressTypeName(value: number) {
  switch (value) {
    case 1:
      return "p2pk"
    case 2:
      return "p2sh"
    case 3:
      return "p2s"
    default:
      return `unknown:${value}`
  }
}

function jsonOk(body: unknown) {
  return NextResponse.json({ ok: true, ...asObject(body) }, {
    headers: { "Cache-Control": "no-store" },
  })
}

function jsonError(status: number, error: string, headers?: Record<string, string>) {
  return NextResponse.json({ ok: false, error }, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  })
}

function asObject(value: unknown) {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return { value }
}
