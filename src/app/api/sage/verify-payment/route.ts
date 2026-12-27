import { NextRequest } from "next/server"
import { verifyBuyerQuote } from "@/lib/sage/payments/agreement"
import { verifyAndSettle } from "@/lib/sage/payments/verify"
import { hashQuestionForToken, signPaymentToken, TOKEN_TTL_MS } from "@/lib/sage/payments/token"
import { readJsonObject, RequestBodyError } from "@/lib/http/read-json"
import { MAX_QUESTION_CHARS } from "@/lib/sage/history"
import { checkSageRateLimit, clientKey, retryAfterSeconds } from "@/lib/rate-limit"
import type { SageBuyerQuote, SageVerificationResult } from "@/lib/sage/payments/types"
import { buildSageReceiptBundle, receiptAliases } from "@/lib/sage/receipts/bundle"
import { isReceiptStorageConfigured, loadReceiptBundle, saveReceiptBundle } from "@/lib/sage/receipts/storage"
import { recoverSettlement, persistSettlement } from "@/lib/sage/receipts/recovery"
import type { SageReceiptBundle } from "@/lib/sage/receipts/types"

export const runtime = "nodejs"
export const maxDuration = 60

interface VerifyRequest {
  quote?: Partial<SageBuyerQuote>
  question?: string
  noteBoxId?: string
}

export async function POST(req: NextRequest) {
  const rl = checkSageRateLimit(clientKey(req))
  if (!rl.allowed) {
    return jsonError(429, "Rate limit hit. Try again shortly.", {
      retryAfter: retryAfterSeconds(rl),
    })
  }

  let body: VerifyRequest
  try {
    body = await readJsonObject(req)
  } catch (error) {
    if (error instanceof RequestBodyError) return jsonError(error.status, error.message)
    throw error
  }

  if (!body.quote || typeof body.quote !== "object" ||
      typeof body.question !== "string" || !body.question.trim() || body.question.length > MAX_QUESTION_CHARS ||
      typeof body.noteBoxId !== "string" || !/^[0-9a-f]{64}$/i.test(body.noteBoxId)) {
    return jsonError(400, "A quote, question and 64-character Note box id are required.")
  }
  if (!isReceiptStorageConfigured()) return jsonError(503, "Payment receipt storage is unavailable.")
  const { question } = body
  const noteBoxId = body.noteBoxId.toLowerCase()
  let verifiedQuote
  try {
    verifiedQuote = await verifyBuyerQuote(body.quote, question)
  } catch {
    return jsonError(503, "Sage payment verification is unavailable.")
  }
  if (!verifiedQuote) {
    return jsonError(400, "Use the original private Sage quote. If you already issued a Note with an older quote, keep its box id for support.")
  }
  const { quote, taskOutput } = verifiedQuote
  const proof = { quoteId: quote.quoteId, noteBoxId }
  const network = "testnet"
  async function respond(bundle: SageReceiptBundle, recover = false) {
    if (bundle.privacy !== "opaque_task_v2" || bundle.quote.quoteId !== quote.quoteId ||
        bundle.task.task_hash !== quote.taskHash || bundle.chain.note_box_id !== noteBoxId ||
        bundle.network !== network) return jsonError(409, "The stored Note is bound to a different quote.")
    const issuedAt = Date.parse(bundle.created_at)
    if (!Number.isFinite(issuedAt) || Date.now() - issuedAt > TOKEN_TTL_MS) {
      return jsonError(410, "The premium access period for this Note has ended.", { receiptId: bundle.id })
    }
    if (recover && bundle.status === "verified_pending_redemption") {
      try {
        bundle = await recoverSettlement(bundle)
      } catch {
        // A verified buyer retains access while the explorer or signer is unavailable.
      }
    }
    const paymentToken = signPaymentToken({
      quoteId: quote.quoteId, receiptId: bundle.id, questionHash: hashQuestionForToken(question),
    }, issuedAt)
    return jsonOk({
      ok: true, paymentToken, receiptId: bundle.id, receiptUrl: bundle.public_receipt_url,
      receiptApiUrl: bundle.api_receipt_url, settlementTxId: bundle.chain.settlement_tx_id,
      accordSettlementId: bundle.accord.settlement_receipt_json?.settlement_id,
      receiptStorage: { ok: true },
    })
  }

  const existing = await loadReceiptBundle(noteBoxId)
  if (existing.bundle) return respond(existing.bundle, true)
  if (existing.error) return jsonError(503, "Receipt storage is unavailable. Retry with the same Note.")
  if (Date.parse(quote.expiresAt) < Date.now()) {
    return jsonError(410, "This quote expired before verification. Keep any existing Note box id for support.")
  }

  function bundleFor(result: SageVerificationResult) {
    if (!result.agreement) throw new Error("Missing verified agreement")
    return buildSageReceiptBundle({ quote, proof, result, agreement: result.agreement, network })
  }
  let checkpoint: SageReceiptBundle | undefined
  try {
    const result = await verifyAndSettle({
      quote, proof, taskOutputDigest: taskOutput,
      beforeSettlement: async (verified) => {
        const pending = bundleFor(verified)
        // Exactly one process gets permission to redeem this Note. A retry of an
        // accepted request recovers the same entitlement, even after quote expiry.
        const saved = await saveReceiptBundle(pending, [], true)
        if (!saved.ok) throw new Error("Checkpoint unavailable")
        checkpoint = pending
      },
    })
    if (!result.ok) {
      const concurrent = await loadReceiptBundle(noteBoxId)
      if (concurrent.bundle) return respond(concurrent.bundle)
      return jsonError(402, "The Note could not be verified against this quote.")
    }
    const receipt = bundleFor(result)
    if (receipt.status === "settled_on_chain") {
      const settled = await persistSettlement(receipt)
      if (settled) return respond(settled)
    } else {
      await saveReceiptBundle(receipt, receiptAliases(receipt))
      return respond(receipt)
    }
  } catch {
    // Another worker may have won the create-only write, or our process may have
    // lost the final write acknowledgement after a successful redemption.
  }
  if (checkpoint) return respond(checkpoint)
  const recovered = await loadReceiptBundle(noteBoxId)
  if (recovered.bundle) return respond(recovered.bundle)
  return jsonError(503, "Verification could not finish. Retry with the same quote and Note.")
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
