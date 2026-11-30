/**
 * Build an Accord Agreement for a single Sage premium query.
 *
 * The agreement carries a task hash derived from the user's question +
 * a fixed answer-quality predicate (verifier_receipt). The buyer's
 * browser wallet issues a Note pinned to this hash; Sage's seller agent
 * verifies the Note matches the agreement before answering.
 */

import { createHash, randomBytes } from "node:crypto"
import type { AccordAgreement } from "@accord-protocol/core"
import { computeTaskHashAsync } from "ergo-agent-pay"
import { accordObjectId, inlineInputRef } from "@/lib/sage/accord-v0"
import { matchesAuthorization, quoteAuthorization } from "./token"
import type { SageBuyerQuote, SageQuote } from "./types"
import { getSageWalletConfig } from "./wallet"

const QUOTE_PRICE_ERG = "0.001"
const QUOTE_TTL_SECONDS = 600

export interface BuildQuoteOpts {
  question: string
}

/** The Note redemption publishes task_output. Commit to an opaque, per-quote value. */
export async function buildSageQuote(opts: BuildQuoteOpts): Promise<SageBuyerQuote> {
  const cfg = getSageWalletConfig()
  const quoteId = randomBytes(16).toString("hex")
  const issuedAt = nowIsoUtc()
  const expiresAt = new Date(Date.parse(issuedAt) + QUOTE_TTL_SECONDS * 1000).toISOString().replace(/\.000Z$/, "Z")
  const terms = {
    quoteId, issuedAt, expiresAt, price: QUOTE_PRICE_ERG,
    receiverAddress: cfg.address, reserveBoxId: cfg.reserveBoxId, deadline: "+120 blocks" as const,
  }
  const authorization = authorizeTerms(terms, opts.question, cfg.network)
  const taskHash = await computeTaskHashAsync(taskOutputForQuote(authorization))
  return { ...terms, taskHash, authorization }
}

function authorizeTerms(quote: Omit<SageQuote, "taskHash">, question: string, network: string) {
  return quoteAuthorization([
    network, quote.quoteId, quote.issuedAt ?? "", quote.expiresAt, quote.price, quote.receiverAddress,
    quote.reserveBoxId, quote.deadline, canonicalizeQuestion(question),
  ])
}

function taskOutputForQuote(authorization: string): string {
  return createHash("sha256").update("sage-note-preimage-v2:").update(authorization).digest("hex")
}

/** Rebuild the trusted public fields, dropping extra properties supplied by the caller. */
export async function verifyBuyerQuote(input: Partial<SageBuyerQuote>, question: string) {
  const cfg = getSageWalletConfig()
  const { quoteId, issuedAt, expiresAt, price, receiverAddress, reserveBoxId, deadline, taskHash } = input
  if (typeof quoteId !== "string" || !/^[a-f0-9]{32}$/.test(quoteId) ||
      typeof issuedAt !== "string" || typeof expiresAt !== "string" ||
      Date.parse(expiresAt) - Date.parse(issuedAt) !== QUOTE_TTL_SECONDS * 1000 ||
      price !== QUOTE_PRICE_ERG || receiverAddress !== cfg.address || reserveBoxId !== cfg.reserveBoxId ||
      deadline !== "+120 blocks" || typeof taskHash !== "string") return null

  const quote: SageQuote = { quoteId, issuedAt, expiresAt, price, receiverAddress, reserveBoxId, deadline, taskHash }
  const authorization = authorizeTerms(quote, question, cfg.network)
  if (!matchesAuthorization(input.authorization, authorization)) return null
  const taskOutput = taskOutputForQuote(authorization)
  if (await computeTaskHashAsync(taskOutput) !== taskHash) return null
  return { quote, taskOutput }
}

/**
 * Project a SageQuote into a full accord.agreement.v0 — used when
 * verifying the buyer's Note against the rail.
 */
export function quoteToAgreement(quote: SageQuote): AccordAgreement {
  return {
    type: "accord.agreement.v0",
    version: "v0",
    agreement_id: accordObjectId("acc", {
      provider: "sage",
      quote_id: quote.quoteId,
      task_hash: quote.taskHash,
    }),
    created_at: quote.issuedAt ?? nowIsoUtc(),
    buyer: { id: "agent://sage-anonymous-buyer" },
    seller: { id: `agent://ergo-testnet/${quote.receiverAddress}` },
    task: {
      kind: "sage_premium_query",
      input_ref: inlineInputRef(`blake2b256:0x${quote.taskHash}`),
      description: "Premium answer from Sage with code-grade depth and Sonnet 4.6 reasoning.",
      output_schema: "sage.premium_answer.v0",
    },
    price: { amount: quote.price, currency: "ERG", decimals: 9 },
    payment: {
      mode: "note",
      rail: "ergo",
      reserve_ref: `ergo:box:${quote.reserveBoxId}`,
      deadline: quote.deadline,
    },
    verification: {
      required: true,
      method: "verifier_receipt",
      verifier: "verifier://sage-self-v0",
      evidence_required: ["schema_valid"],
    },
    settlement: {
      mode: "inline",
      refund_policy: "expiry",
      dispute_policy: "verifier_panel",
    },
    metadata: { labels: ["sage", "premium-query"], sage_quote_id: quote.quoteId },
  }
}

export function canonicalizeQuestion(question: string): string {
  return question
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[.!?]+$/, "")
    .toLowerCase()
}

function nowIsoUtc(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z")
}
