import { NextResponse } from "next/server"
import { subscribeToNewsletter } from "@/lib/beehiiv-api"
import { readJsonObject, RequestBodyError } from "@/lib/http/read-json"
import { clientKey, createRateLimiter, retryAfterSeconds } from "@/lib/rate-limit"

const MAX_BODY_BYTES = 8 * 1024
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const checkRateLimit = createRateLimiter({ max: 10, windowMs: 60_000 })

export async function POST(request: Request) {
  const limit = checkRateLimit(clientKey(request))
  if (!limit.allowed) {
    return failure(429, "Too many attempts. Please try again in a minute.", {
      "Retry-After": String(retryAfterSeconds(limit)),
    })
  }

  let body: Record<string, unknown>
  try {
    body = await readJsonObject(request, MAX_BODY_BYTES)
  } catch (error) {
    if (error instanceof RequestBodyError) return failure(error.status, error.message)
    throw error
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : ""
  if (!email) return failure(400, "Email is required")
  if (email.length > 254 || !EMAIL_RE.test(email)) return failure(400, "Invalid email format")

  const result = await subscribeToNewsletter(email, {
    source: safeText(body.utmSource) || safeText(body.source) || "website",
    medium: safeText(body.utmMedium) || "newsletter_form",
    campaign: safeText(body.utmCampaign) || "ergo_newsletter",
    referringSite: request.headers.get("referer")?.slice(0, 500),
  })
  if (result.ok) return NextResponse.json({ success: true, message: "Successfully subscribed to newsletter!" })
  if (result.reason === "invalid_email") return failure(400, "Please enter a valid email address.")

  // Our side or the provider failed. Keep the address out of the log.
  console.error(`[newsletter] ${result.reason}: ${(result.detail ?? "missing credentials").replaceAll(email, "<email>")}`)
  return failure(result.reason === "not_configured" ? 503 : 502, "Failed to subscribe. Please try again.")
}

function failure(status: number, error: string, headers?: Record<string, string>) {
  return NextResponse.json({ success: false, error }, { status, headers: { "Cache-Control": "no-store", ...headers } })
}

function safeText(value: unknown): string {
  return typeof value === "string" ? value.trim().replace(/[^\w .:/-]/g, "").slice(0, 120) : ""
}
