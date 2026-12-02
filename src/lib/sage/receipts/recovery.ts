import { accordObjectId } from "@/lib/sage/accord-v0"
import { fetchBox, fetchTransaction, txPaysAddress } from "@/lib/sage/explorer/fetch-tx"
import { normalizeSettlementReceiptForAccordV0 } from "./artifacts"
import { buildSageReceiptBundle, receiptAliases } from "./bundle"
import { indexReceiptAliases, loadReceiptBundle, saveReceiptBundle } from "./storage"
import type { SageReceiptBundle } from "./types"

/** A racing retry can discover the chain result before the original worker saves it. */
export async function persistSettlement(bundle: SageReceiptBundle): Promise<SageReceiptBundle | null> {
  const saved = await saveReceiptBundle(bundle, receiptAliases(bundle), true)
  if (saved.ok) return bundle
  const existing = (await loadReceiptBundle(bundle.id)).bundle
  if (!existing || existing.status !== "settled_on_chain" || existing.network !== bundle.network ||
      existing.quote.quoteId !== bundle.quote.quoteId || existing.chain.note_box_id !== bundle.chain.note_box_id) {
    return null
  }
  // An earlier write can have succeeded before some aliases were indexed.
  try {
    await indexReceiptAliases(existing.id, receiptAliases(existing), existing.updated_at)
  } catch {
    // The canonical transaction receipt is durable and can be returned directly.
  }
  return existing
}

/** Reconcile an interrupted write from confirmed explorer evidence without submitting a transaction. */
export async function recoverSettlement(pending: SageReceiptBundle): Promise<SageReceiptBundle> {
  const agreement = pending.accord.agreement_json
  const verification = pending.accord.verification_receipt_json
  const verificationHash = pending.accord.verification_receipt_hash
  if (pending.privacy !== "opaque_task_v2" || pending.status !== "verified_pending_redemption" ||
      !agreement || !verification || !verificationHash) return pending

  const noteId = pending.chain.note_box_id
  const { network, quote } = pending
  const { box } = await fetchBox(noteId, network, undefined, true)
  if (!box?.spentTransactionId || box.boxId !== noteId || box.address !== quote.receiverAddress ||
      !box.hasNoteRegisters || !Number.isSafeInteger(box.value) || box.value <= 0 ||
      BigInt(box.value) < BigInt(pending.chain.payment_nano_erg)) return pending
  const { tx } = await fetchTransaction(box.spentTransactionId, network, true)
  if (!tx || tx.id !== box.spentTransactionId || !tx.inputs.some(input => input.boxId === noteId) ||
      !txPaysAddress(tx, quote.receiverAddress, box.value) || !Number.isFinite(tx.timestamp)) return pending

  const settled = (await loadReceiptBundle(tx.id)).bundle
  if (settled?.chain.note_box_id === noteId && settled.quote.quoteId === quote.quoteId && settled.status === "settled_on_chain") {
    try {
      await indexReceiptAliases(settled.id, receiptAliases(settled), settled.updated_at)
    } catch {
      // The settled receipt remains directly available by transaction ID.
    }
    return settled
  }
  const receipt = normalizeSettlementReceiptForAccordV0({
    type: "accord.settlement_receipt.v0", version: "v0",
    settlement_id: accordObjectId("sr", { agreement_id: agreement.agreement_id, tx_id: tx.id }),
    agreement_id: agreement.agreement_id, agreement_hash: verification.agreement_hash,
    rail: "ergo", mode: "note_redeemed", status: "settled", amount: quote.price,
    currency: "ERG", decimals: 9, tx: { network, tx_id: tx.id, box_id: noteId },
    created_at: new Date(tx.timestamp).toISOString().replace(/\.\d{3}Z$/, "Z"),
  }, agreement, verificationHash, network)
  const bundle = buildSageReceiptBundle({
    quote, agreement, network, proof: pending.payment_proof,
    result: { ok: true, agreement, verificationReceipt: verification, settlementReceipt: receipt, settlementTxId: tx.id },
  })
  return await persistSettlement(bundle) ?? pending
}
