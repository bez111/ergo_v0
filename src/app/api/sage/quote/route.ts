/**
 * POST /api/sage/quote
 *
 * Decides whether a question is premium-tier and, if so, returns a
 * SageQuote (price, receiver address, task hash, deadline). The widget
 * uses this to show the payment modal *before* burning a Claude call.
 *
 * Free queries get { premium: false } and the widget proceeds straight
 * to /api/sage/chat.
 */

import { NextRequest } from "next/server"
import { buildSageQuote } from "@/lib/sage/payments/agreement"
import { isReceiptStorageConfigured } from "@/lib/sage/receipts/storage"
import { decidePremium } from "@/lib/sage/payments/gate"
import { assertPaymentTokenKeyConfigured } from "@/lib/sage/payments/token"
import { readJsonObject, RequestBodyError } from "@/lib/http/read-json"
import { MAX_QUESTION_CHARS, modelHistory } from "@/lib/sage/history"
import { checkSageRateLimit, clientKey, retryAfterSeconds } from "@/lib/rate-limit"

export const runtime = "nodejs"
export const maxDuration = 10

const MAX_BODY_BYTES = 512 * 1024

export async function POST(req: NextRequest) {
  const rl = checkSageRateLimit(clientKey(req))
  if (!rl.allowed) {
    return jsonError(429, "Rate limit: 10 quotes/minute. Try again shortly.", {
      retryAfter: retryAfterSeconds(rl),
    })
  }

  let body: Record<string, unknown>
  try {
    body = await readJsonObject(req, MAX_BODY_BYTES)
  } catch (error) {
    if (error instanceof RequestBodyError) return jsonError(error.status, error.message)
    throw error
  }

  const question = typeof body.question === "string" ? body.question.trim() : ""
  if (!question) return jsonError(400, "question is required")
  if (question.length > MAX_QUESTION_CHARS) return jsonError(400, `question too long (max ${MAX_QUESTION_CHARS} chars)`)

  const decision = decidePremium(question, modelHistory(body.history))
  if (!decision.isPremium) {
    return jsonOk({ premium: false })
  }

  try {
    if (!isReceiptStorageConfigured()) return jsonError(503, "Sage payment receipt storage is unavailable.")
    assertPaymentTokenKeyConfigured()
  } catch (err) {
    const msg = err instanceof Error ? err.message : "payment token config error"
    return jsonError(503, msg)
  }

  // Surface the friendly env-var error from getSageWalletConfig as a
  // 503 instead of a 500 — the widget can render a "Sage premium tier
  // is offline" message rather than crashing.
  let quote
  try {
    quote = await buildSageQuote({ question })
  } catch (err) {
    const msg = err instanceof Error ? err.message : "wallet config error"
    return jsonError(503, msg)
  }

  return jsonOk({
    premium: true,
    reason: decision.reason,
    rationale: decision.rationale,
    quote,
  })
}

function jsonOk(body: unknown) {
  return new Response(JSON.stringify(body), {
    status: 200,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  })
}

function jsonError(status: number, error: string, extras?: Record<string, unknown>) {
  return new Response(JSON.stringify({ error, ...(extras ?? {}) }), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
      ...(status === 429 && extras?.retryAfter
        ? { "retry-after": String(extras.retryAfter) }
        : {}),
    },
  })
}
