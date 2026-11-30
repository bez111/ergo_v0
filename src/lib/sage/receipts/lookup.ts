import { NextResponse } from "next/server"
import {
  explorerBoxUrl,
  explorerUrl,
  fetchBox,
  fetchTransaction,
  nanoToErg,
  txPaysAddress,
  type BoxInfo,
  type TxBox,
} from "@/lib/sage/explorer/fetch-tx"
import {
  isValidReceiptLookupId,
  loadReceiptBundle,
} from "@/lib/sage/receipts/storage"
import { publicSageReceipt } from "@/lib/sage/receipts/bundle"
import { historicalPayments } from "./historical"
import type { SageReceiptBundle } from "@/lib/sage/receipts/types"

export async function lookupPublicReceipt(id: string) {
  const network = (process.env.SAGE_NETWORK ?? "testnet") as "mainnet" | "testnet"
  const receiver = process.env.SAGE_WALLET_ADDRESS

  if (!isValidReceiptLookupId(id)) {
    return NextResponse.json(
      { ok: false, error: "invalid receipt id" },
      { status: 400, headers: noStoreHeaders() },
    )
  }

  const archived = historicalPayments.find(item => item.id === id.toLowerCase() || item.noteBoxId === id.toLowerCase())
  if (archived) {
    const receipt = buildSettledReceipt(archived.id, "testnet", archived.receiver, archived.noteBoxId, archived.nanoErg, archived.settledAt)
    if (archived.hashes) {
      receipt.accord = { ...receipt.accord, ...archived.hashes }
      receipt.completeness = "legacy_hashes_only"
    }
    receipt.note = `Archived public settlement in testnet block ${archived.height}. The signed objects are omitted from this view.`
    return NextResponse.json(receipt, { headers: cacheHeaders() })
  }

  const stored = await loadReceiptBundle(id)
  if (stored.ok && stored.bundle) {
    return NextResponse.json(publicSageReceipt(stored.bundle), { headers: cacheHeaders() })
  }

  if (!/^[0-9a-f]{64}$/i.test(id)) {
    return NextResponse.json(
      {
        ok: false,
        error: "Sage receipt not found in storage",
        id,
        storage_configured: stored.configured,
      },
      { status: 404, headers: noStoreHeaders() },
    )
  }

  const txResult = await fetchTransaction(id, network)
  if (txResult.ok && txResult.tx) {
    const note = findNoteBox(txResult.tx.inputs, receiver)
    const paid = receiver && note && txPaysAddress(txResult.tx, receiver, note.value)
    if (!paid) {
      return NextResponse.json(
        { ok: false, error: "transaction does not pay the configured Sage receiver" },
        { status: 404, headers: noStoreHeaders() },
      )
    }

    return NextResponse.json(buildSettledReceipt(id, network, receiver, note.boxId, note.value, new Date(txResult.tx.timestamp).toISOString()), {
      headers: cacheHeaders(),
    })
  }

  const boxResult = await fetchBox(id, network, receiver ?? undefined)
  if (receiver && boxResult.ok && boxResult.box?.address === receiver && boxResult.box.hasNoteRegisters) {
    if (boxResult.box.spentTransactionId) {
      const spend = await fetchTransaction(boxResult.box.spentTransactionId, network)
      if (!spend.tx || !spend.tx.inputs.some(input => input.boxId === id) || !txPaysAddress(spend.tx, receiver, boxResult.box.value)) {
        return NextResponse.json({ ok: false, error: "Settlement could not be confirmed." }, { status: 404, headers: noStoreHeaders() })
      }
    }
    return NextResponse.json(buildNoteReceipt(boxResult.box, network, receiver), {
      headers: cacheHeaders(),
    })
  }

  return NextResponse.json(
    {
      ok: false,
      error: "Sage receipt not found yet",
      id,
      network,
      storage_configured: stored.configured,
      explorer_url: explorerUrl(id, network),
    },
    { status: txResult.status === 400 ? 400 : 404, headers: noStoreHeaders() },
  )
}

function buildSettledReceipt(
  id: string, network: "mainnet" | "testnet", receiver: string,
  noteId: string, paidNanoErg: number, settledAt: string,
): SageReceiptBundle {
  return {
    ok: true,
    type: "sage.receipt_bundle.v1",
    version: "v1",
    status: "settled_on_chain",
    completeness: "chain_proof_only",
    created_at: settledAt,
    updated_at: settledAt,
    network,
    id,
    public_receipt_url: `https://www.ergoblockchain.org/r/sage/${id}`,
    api_receipt_url: `https://www.ergoblockchain.org/api/sage/receipt/${id}`,
    explorer_url: explorerUrl(id, network),
    quote: nullLegacyQuote(),
    payment_proof: {
      quoteId: "unknown",
      noteBoxId: noteId,
    },
    task: {
      question: null,
      canonical_question: null,
      task_hash: "unknown",
    },
    chain: {
      network,
      receiver: receiver ?? null,
      note_box_id: noteId,
      note_explorer_url: explorerBoxUrl(noteId, network),
      settlement_tx_id: id,
      settlement_explorer_url: explorerUrl(id, network),
      payment_nano_erg: String(paidNanoErg),
      payment_erg: nanoToErg(paidNanoErg),
    },
    accord: chainOnlyAccordArtifacts(),
    note:
      "This is a chain-only fallback receipt. Full Agreement, Verification Receipt, and Settlement Receipt JSON were not found in durable storage for this id.",
  }
}

function buildNoteReceipt(
  box: BoxInfo,
  network: "mainnet" | "testnet",
  receiver?: string,
  storageReason?: string,
): SageReceiptBundle {
  const status = box.spent && box.spentTransactionId
    ? "settled_on_chain"
    : "verified_pending_redemption"
  const createdAt = box.creationTimestamp
    ? new Date(box.creationTimestamp).toISOString()
    : new Date().toISOString()

  return {
    ok: true,
    type: "sage.receipt_bundle.v1",
    version: "v1",
    status,
    completeness: "chain_proof_only",
    created_at: createdAt,
    updated_at: createdAt,
    network,
    id: box.boxId,
    public_receipt_url: `https://www.ergoblockchain.org/r/sage/${box.boxId}`,
    api_receipt_url: `https://www.ergoblockchain.org/api/sage/receipt/${box.boxId}`,
    explorer_url: explorerBoxUrl(box.boxId, network),
    quote: nullLegacyQuote(),
    payment_proof: {
      quoteId: "unknown",
      noteBoxId: box.boxId,
    },
    task: {
      question: null,
      canonical_question: null,
      task_hash: "unknown",
    },
    chain: {
      network,
      receiver: receiver ?? null,
      note_box_id: box.boxId,
      note_explorer_url: explorerBoxUrl(box.boxId, network),
      settlement_tx_id: box.spentTransactionId ?? null,
      settlement_explorer_url: box.spentTransactionId
        ? explorerUrl(box.spentTransactionId, network)
        : null,
      payment_nano_erg: String(box.value),
      payment_erg: nanoToErg(box.value),
    },
    accord: chainOnlyAccordArtifacts(),
    note:
      storageReason ??
      "This is a chain-only fallback receipt. Full Agreement, Verification Receipt, and Settlement Receipt JSON were not found in durable storage for this id.",
  }
}

function chainOnlyAccordArtifacts() {
  return {
    agreement_hash: null,
    verification_receipt_hash: null,
    settlement_receipt_hash: null,
    agreement_json: null,
    verification_receipt_json: null,
    settlement_receipt_json: null,
  }
}

function nullLegacyQuote() {
  return {
    quoteId: "unknown",
    taskHash: "unknown",
    price: "0",
    expiresAt: "1970-01-01T00:00:00Z",
    receiverAddress: "unknown",
    reserveBoxId: "unknown",
    deadline: "+0 blocks" as const,
  }
}

function findNoteBox(boxes: TxBox[], receiver?: string): TxBox | undefined {
  return boxes.find((box) => {
    if (!receiver || box.address !== receiver) return false
    const regs = box.additionalRegisters
    if (!regs || typeof regs !== "object") return false
    const keys = Object.keys(regs)
    return keys.includes("R4") && keys.includes("R5") && keys.includes("R6")
  })
}

function cacheHeaders() {
  return { "cache-control": "public, max-age=30, s-maxage=30" }
}

function noStoreHeaders() {
  return { "cache-control": "no-store" }
}
