import { createErgoRailAdapter } from "@accord-protocol/rails-ergo"
import type { SagePaymentProof, SageQuote, SageVerificationResult } from "./types"
import { quoteToAgreement } from "./agreement"
import { getSageAgent } from "./wallet"
import { buildSageNoteOps } from "./note-ops"
import {
  buildPendingSettlementReceipt,
  buildVerificationReceipt,
  normalizeSettlementReceiptForAccordV0,
  prefixedAccordHash,
} from "@/lib/sage/receipts/artifacts"
import { recordSignerOpsEvent } from "@/lib/sage/signer-ops"

export interface VerifyOpts {
  quote: SageQuote
  /** Buyer's payment proof — note_box_id, etc. */
  proof: SagePaymentProof
  /** Opaque bytes committed to by the issued Note. */
  taskOutputDigest: string
  beforeSettlement: (verified: SageVerificationResult) => Promise<void>
}

/**
 * Verify the Note matches the quote and redeem it. Returns settlement
 * receipt id for the /r/sage/<id> page on success, or an error code
 * shaped for the widget to render.
 */
export async function verifyAndSettle(opts: VerifyOpts): Promise<SageVerificationResult> {
  const agreement = quoteToAgreement(opts.quote)
  const network = (process.env.SAGE_NETWORK ?? "testnet") as "mainnet" | "testnet"

  const sellerAgent = getSageAgent()
  // buildSageNoteOps wraps ergo-agent-pay so the v1 explorer's object-
  // shaped register response (R4 = { serializedValue, sigmaType, ... })
  // is flattened to the hex string ergo-agent-pay's parser expects.
  // Without it checkNote dies with "e.slice is not a function" and
  // rails-ergo maps the error to NOTE_NOT_FOUND.
  const ops = buildSageNoteOps(sellerAgent)
  const rail = createErgoRailAdapter({ ops, network })

  // 1. Verify the buyer's Note exists, is unredeemed, and matches the
  //    agreement's task hash + reserve binding + value.
  const verify = await rail.verifyPayment({
    agreement,
    payment: {
      note_box_id: opts.proof.noteBoxId,
      task_output: opts.taskOutputDigest,
      receiver_address: opts.quote.receiverAddress,
    },
  })

  if (!verify.ok) {
    return {
      ok: false,
      error: `${verify.code}: ${verify.message ?? "rail rejected payment"}`,
    }
  }

  const verificationReceipt = buildVerificationReceipt({
    agreement,
    quote: opts.quote,
    proof: opts.proof,
    taskOutputDigest: opts.taskOutputDigest,
  })
  const verificationReceiptHash = prefixedAccordHash(verificationReceipt)

  const pending = {
    ok: true, receiptId: opts.proof.noteBoxId, agreement, verificationReceipt,
    settlementReceipt: buildPendingSettlementReceipt({
      agreement, quote: opts.quote, proof: opts.proof, network, verificationReceiptHash,
    }),
  }
  // The entitlement must survive a timeout or process loss during redemption.
  await opts.beforeSettlement(pending)
  if (!rail.settle) return pending

  try {
    const settle = await rail.settle({
      agreement,
      payment: {
        note_box_id: opts.proof.noteBoxId,
        task_output: opts.taskOutputDigest,
        receiver_address: opts.quote.receiverAddress,
      },
      verification: undefined,
    })
    if (settle.status !== "settled" || !/^[0-9a-f]{64}$/i.test(settle.tx.tx_id) ||
        settle.tx.tx_id === opts.proof.noteBoxId) return pending
    const settlementTxId = settle.tx.tx_id
    const settlementReceipt = normalizeSettlementReceiptForAccordV0(settle, agreement, verificationReceiptHash, network)
    await recordSignerOpsEvent({
      kind: "redemption_settled",
      network,
      quote_id: opts.quote.quoteId,
      agreement_id: agreement.agreement_id,
      note_box_id: opts.proof.noteBoxId,
      receipt_id: settlementTxId,
      settlement_tx_id: settlementTxId,
    })
    return {
      ok: true,
      settlementTxId,
      // Public receipt routes stay anchored to the on-chain tx when
      // settlement exists; otherwise the Note box id remains the anchor.
      receiptId: settlementTxId,
      accordSettlementId: settlementReceipt.settlement_id,
      agreement,
      verificationReceipt,
      settlementReceipt,
    }
  } catch {
    await recordSignerOpsEvent({
      kind: "redemption_deferred", network, quote_id: opts.quote.quoteId,
      agreement_id: agreement.agreement_id, note_box_id: opts.proof.noteBoxId,
      receipt_id: opts.proof.noteBoxId, error: "Redemption was not confirmed.",
    })
    return pending
  }
}
