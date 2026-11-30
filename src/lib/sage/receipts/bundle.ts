import type { AccordAgreement } from "@accord-protocol/core"
import type { SagePaymentProof, SageQuote, SageVerificationResult } from "@/lib/sage/payments/types"
import { explorerBoxUrl, explorerUrl } from "@/lib/sage/explorer/fetch-tx"
import {
  nowIsoSecond,
  prefixedAccordHash,
} from "./artifacts"
import type { SageReceiptBundle, SageReceiptNetwork } from "./types"

interface BuildReceiptBundleOpts {
  quote: SageQuote
  proof: SagePaymentProof
  result: SageVerificationResult
  agreement: AccordAgreement
  network: SageReceiptNetwork
}

const SITE_URL = "https://www.ergoblockchain.org"

export function buildSageReceiptBundle(opts: BuildReceiptBundleOpts): SageReceiptBundle {
  const { quote, proof, result, agreement, network } = opts
  if (!result.verificationReceipt || !result.settlementReceipt) {
    throw new Error("verification and settlement receipt artifacts are required")
  }

  const settlementTxId = result.settlementTxId && isHex64(result.settlementTxId)
    ? result.settlementTxId.toLowerCase()
    : null
  const id = settlementTxId ?? proof.noteBoxId.toLowerCase()
  const status = settlementTxId ? "settled_on_chain" : "verified_pending_redemption"
  const now = nowIsoSecond()

  return {
    privacy: "opaque_task_v2",
    ok: true,
    type: "sage.receipt_bundle.v1",
    version: "v1",
    id,
    status,
    completeness: "full_receipt_bundle",
    created_at: result.verificationReceipt.created_at,
    updated_at: now,
    network,
    public_receipt_url: `${SITE_URL}/r/sage/${id}`,
    api_receipt_url: `${SITE_URL}/api/sage/receipt/${id}`,
    explorer_url: settlementTxId ? explorerUrl(settlementTxId, network) : explorerBoxUrl(proof.noteBoxId, network),
    quote: publicQuote(quote),
    payment_proof: { quoteId: quote.quoteId, noteBoxId: proof.noteBoxId },
    task: {
      question: null,
      canonical_question: null,
      task_hash: quote.taskHash,
    },
    chain: {
      network,
      receiver: quote.receiverAddress,
      note_box_id: proof.noteBoxId,
      note_explorer_url: explorerBoxUrl(proof.noteBoxId, network),
      settlement_tx_id: settlementTxId,
      settlement_explorer_url: settlementTxId ? explorerUrl(settlementTxId, network) : null,
      payment_erg: quote.price,
      payment_nano_erg: ergDecimalToNanoString(quote.price),
    },
    accord: {
      agreement_hash: prefixedAccordHash(agreement),
      verification_receipt_hash: prefixedAccordHash(result.verificationReceipt),
      settlement_receipt_hash: prefixedAccordHash(result.settlementReceipt),
      agreement_json: agreement,
      verification_receipt_json: result.verificationReceipt,
      settlement_receipt_json: result.settlementReceipt,
    },
  }
}

function publicQuote(input: SageQuote): SageQuote {
  const { quoteId, taskHash, issuedAt, expiresAt, price, receiverAddress, reserveBoxId, deadline } = input
  return { quoteId, taskHash, issuedAt, expiresAt, price, receiverAddress, reserveBoxId, deadline }
}

/** Publish original signed bytes only for receipts created with the opaque task format. */
export function publicSageReceipt(bundle: SageReceiptBundle): SageReceiptBundle {
  const { id, status, created_at, updated_at, network } = bundle
  const opaque = bundle.privacy === "opaque_task_v2"
  const noteId = bundle.chain.note_box_id
  const txId = bundle.chain.settlement_tx_id
  const quote = publicQuote(bundle.quote)
  if (!opaque) {
    // Older quotes were supplied by clients. Publish only recognisable chain identifiers.
    quote.quoteId = /^[a-f0-9]{20}$/i.test(quote.quoteId) ? quote.quoteId : "unknown"
    quote.taskHash = isHex64(quote.taskHash) ? quote.taskHash : "unknown"
    quote.reserveBoxId = isHex64(quote.reserveBoxId) ? quote.reserveBoxId : "unknown"
    quote.receiverAddress = /^[1-9A-HJ-NP-Za-km-z]{45,60}$/.test(quote.receiverAddress) ? quote.receiverAddress : "unknown"
    quote.price = /^\d+(\.\d{1,9})?$/.test(quote.price) ? quote.price : "0"
    quote.deadline = "+120 blocks"
    delete quote.issuedAt
    quote.expiresAt = ""
  }
  return {
    ok: true, type: "sage.receipt_bundle.v1", version: "v1", id, status, network, created_at, updated_at,
    ...(opaque ? { privacy: bundle.privacy } : {}),
    completeness: opaque ? bundle.completeness : "legacy_hashes_only",
    public_receipt_url: `${SITE_URL}/r/sage/${id}`,
    api_receipt_url: `${SITE_URL}/api/sage/receipt/${id}`,
    explorer_url: txId ? explorerUrl(txId, network) : explorerBoxUrl(noteId, network),
    quote,
    task: { question: null, canonical_question: null, task_hash: quote.taskHash },
    payment_proof: { quoteId: quote.quoteId, noteBoxId: noteId },
    chain: {
      network, receiver: quote.receiverAddress === "unknown" ? null : quote.receiverAddress,
      note_box_id: noteId, note_explorer_url: explorerBoxUrl(noteId, network),
      settlement_tx_id: txId, settlement_explorer_url: txId ? explorerUrl(txId, network) : null,
      payment_erg: quote.price, payment_nano_erg: ergDecimalToNanoString(quote.price),
    },
    accord: opaque ? bundle.accord : {
      agreement_hash: bundle.accord.agreement_hash,
      verification_receipt_hash: bundle.accord.verification_receipt_hash,
      settlement_receipt_hash: bundle.accord.settlement_receipt_hash,
      agreement_json: null, verification_receipt_json: null, settlement_receipt_json: null,
    },
  }
}

export function receiptAliases(bundle: SageReceiptBundle): string[] {
  const aliases = new Set<string>()
  aliases.add(bundle.quote.quoteId)
  aliases.add(bundle.payment_proof.noteBoxId)
  aliases.add(bundle.accord.agreement_json?.agreement_id ?? "")
  aliases.add(bundle.accord.verification_receipt_json?.receipt_id ?? "")
  aliases.add(bundle.accord.settlement_receipt_json?.settlement_id ?? "")
  if (bundle.chain.settlement_tx_id) aliases.add(bundle.chain.settlement_tx_id)
  aliases.delete("")
  aliases.delete(bundle.id)
  return Array.from(aliases)
}

function isHex64(value: string): boolean {
  return /^[0-9a-f]{64}$/i.test(value)
}

function ergDecimalToNanoString(value: string): string {
  const [wholeRaw, fracRaw = ""] = value.split(".")
  const whole = BigInt(wholeRaw || "0")
  const frac = BigInt((fracRaw + "000000000").slice(0, 9))
  return (whole * BigInt("1000000000") + frac).toString()
}
