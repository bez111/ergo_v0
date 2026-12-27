import Anthropic from "@anthropic-ai/sdk"
import { readJsonObject, RequestBodyError } from "@/lib/http/read-json"
import { checkSageRateLimit, clientKey, retryAfterSeconds } from "@/lib/rate-limit"
import { MAX_QUESTION_CHARS, modelHistory } from "@/lib/sage/history"
import { retrieve, formatContext } from "@/lib/sage/retrieve"
import { decidePremium } from "@/lib/sage/payments/gate"
import {
  hashQuestionForToken,
  isPaymentTokenKeyConfigured,
  verifyPaymentToken,
} from "@/lib/sage/payments/token"

export const runtime = "nodejs"
export const maxDuration = 60

// Free tier: short answers, light retrieval. Premium tier: deeper retrieval and
// longer answers, only for a request that carries a valid Sage payment token.
// The rates are USD per million tokens and feed the cost estimate in the log.
const TIERS = {
  free: { model: "claude-haiku-4-5-20251001", maxTokens: 800, documents: 5, inputRate: 1, outputRate: 5 },
  premium: { model: "claude-sonnet-4-6", maxTokens: 2400, documents: 10, inputRate: 3, outputRate: 15 },
} as const

/** Twelve turns of the longest text that the model history keeps, in any script. */
const MAX_BODY_BYTES = 512 * 1024

const SYSTEM_PROMPT_BASE = `You are Sage, the assistant of https://www.ergoblockchain.org.

The site is about paying an AI agent on the Ergo blockchain only when the work is accepted: a contract keeps the money until two of three reviewers accept the result, and returns it to the client after the deadline.

You answer questions about:
- This contract: how it works, how to run the example, what it does not do, how far it is
- When to use something else, such as x402 or ERC-8183
- Other projects for AI agents on Ergo, the Accord Protocol, and you yourself as a demo
- The Ergo blockchain: eUTXO, ErgoScript, mining, tokens, Babel Fees

Voice: short, plain, honest. Mirror the language the user writes in. Explain a term when you use it for the first time. No hype words ("revolutionary", "game-changing", "leverage"). Cite sources by linking to the URLs from the context block, e.g. "[How it works](/agent-economy)".

Hard rules:
1. Answer ONLY using the provided context. If the context doesn't cover the question, say so plainly: "I don't have that in the indexed docs — try /faq or ask in Discord." Never make up specifics, addresses, numbers, or APIs.
2. The contract is for the test network only, because nobody independent has audited it. Say this whenever somebody wants to use real money. Credit between agents (Notes, Reserves, Trackers) is a prototype.
3. If asked about non-Ergo topics (other chains in detail, off-topic), redirect: "I'm focused on Ergo and paying agents. For X, check [their docs]." Ergo here is the blockchain, not Amazon's AI model of the same name.
4. If asked about prices, predictions, or financial advice — refuse: "I don't do price talk."
5. **CODE GENERATION POLICY (zero-hallucination)**: Do NOT invent Fleet SDK calls, ErgoScript snippets, or any function signatures from memory. You may repeat commands and function names that are in the context. For any other code, send the user to the source: the example at [github.com/bez111/ergo_v0/examples/pay-on-acceptance](https://github.com/bez111/ergo_v0/tree/main/examples/pay-on-acceptance), Accord at [github.com/accord-protocol/accord-protocol](https://github.com/accord-protocol/accord-protocol) and the Fleet SDK docs at [fleet-sdk.github.io](https://fleet-sdk.github.io).
6. If asked about yourself ("what are you", "how do you work", "who built you") — explain plainly: "I'm Sage, the assistant of this site. I run on Claude (Haiku for free questions, Sonnet for paid deep ones) with retrieval over the indexed pages. Deep questions are paid in testnet ERG, before I answer: I do not use the contract with reviewers yet."
7. If asked about live chain data (current block height, mempool, current price, current node count) — say "that's real-time chain data, not in my docs" and link to [explorer.ergoplatform.com](https://explorer.ergoplatform.com).
8. For wallets, exchanges, news, the team and the history of Ergo that are NOT in the context, link to the main site [ergoplatform.org](https://ergoplatform.org) and the main documentation [docs.ergoplatform.com](https://docs.ergoplatform.com).`

const FREE_TIER_TAIL = `\n\nTier: FREE. Keep answers under 250 words. One short paragraph + a bullet list beats a wall of text.`

const PREMIUM_TIER_TAIL = `\n\nTier: PREMIUM (the user paid in testnet ERG via an Accord Note for this answer). Take the full context window — go up to 2000 tokens if the question warrants it. Walk through reasoning step-by-step. When code questions come, still don't invent SDK calls (rule 4 stands), but you may sketch ErgoScript pseudo-syntax that compiles in spirit and link to the canonical source. Show your sources inline.`

function buildPrompt(latestUserMessage: string, premium: boolean): string {
  const docs = retrieve(latestUserMessage, TIERS[premium ? "premium" : "free"].documents)
  const context = formatContext(docs)
  const tail = premium ? PREMIUM_TIER_TAIL : FREE_TIER_TAIL
  const base = `${SYSTEM_PROMPT_BASE}${tail}`
  return context
    ? `${base}\n\n--- INDEXED CONTEXT (use only these to answer) ---\n${context}\n--- END CONTEXT ---`
    : `${base}\n\n(No indexed context matched this query — answer "I don't have that in the indexed docs" if you can't honestly answer from general Ergo knowledge.)`
}

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) return jsonError(503, "Sage is offline (missing ANTHROPIC_API_KEY).")

  const rl = checkSageRateLimit(clientKey(req))
  if (!rl.allowed) {
    return jsonError(
      429,
      "Rate limit: 10 questions/minute. Take a breath, try again in a moment.",
      { resetAt: rl.resetAt },
      { "retry-after": String(retryAfterSeconds(rl)) },
    )
  }

  let body: Record<string, unknown>
  try {
    body = await readJsonObject(req, MAX_BODY_BYTES)
  } catch (error) {
    if (error instanceof RequestBodyError) return jsonError(error.status, error.message)
    throw error
  }

  const question = Array.isArray(body.messages) ? body.messages.at(-1)?.content : undefined
  if (typeof question === "string" && question.length > MAX_QUESTION_CHARS) {
    return jsonError(400, `Question too long (max ${MAX_QUESTION_CHARS} characters).`)
  }
  const messages = modelHistory(body.messages)
  const latest = messages.at(-1)
  if (latest?.role !== "user") return jsonError(400, "Last message must be from user.")
  const latestUser = latest.content

  // Premium routing: a valid token whose questionHash matches the
  // current question promotes the call. Any mismatch falls back to the
  // free tier silently — never error here, the user already paid; the
  // worst we should do is downgrade quality. (We log it so we can spot
  // a token-binding regression.)
  let premium = false
  if (typeof body.paymentToken === "string" && body.paymentToken.length <= 4096) {
    const tokenCheck = verifyPaymentToken(body.paymentToken)
    if (tokenCheck.ok && tokenCheck.payload) {
      const expected = hashQuestionForToken(latestUser)
      if (tokenCheck.payload.questionHash === expected) {
        premium = true
      } else {
        console.warn(
          `[sage] payment token questionHash mismatch — falling back to free tier`,
        )
      }
    } else {
      console.warn(`[sage] invalid payment token: ${tokenCheck.error}`)
    }
  }

  // Premium-eligible question without a token — return 402 so the widget
  // knows to fetch a quote and open the payment modal. ONLY if the
  // Sage wallet is actually configured on this deployment; otherwise
  // gracefully serve the free tier so the chat keeps working before
  // testnet env vars are provisioned.
  if (
    !premium &&
    process.env.SAGE_WALLET_ADDRESS &&
    process.env.SAGE_RESERVE_BOX_ID &&
    isPaymentTokenKeyConfigured()
  ) {
    const decision = decidePremium(latestUser, messages)
    if (decision.isPremium) {
      return jsonError(402, "premium_payment_required", {
        reason: decision.reason,
        rationale: decision.rationale,
      })
    }
  }

  const system = buildPrompt(latestUser, premium)
  const { model, maxTokens, inputRate, outputRate } = TIERS[premium ? "premium" : "free"]

  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

  const encoder = new TextEncoder()
  let upstream: ReturnType<typeof client.messages.stream> | undefined
  let readerLeft = false
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        if (readerLeft) return
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        )
      }

      // First event tells the widget which tier we're serving so it can
      // render a small badge ("FREE" / "PREMIUM · paid via Accord").
      send("tier", { tier: premium ? "premium" : "free", model })

      try {
        upstream = client.messages.stream(
          { model, max_tokens: maxTokens, system, messages },
          { signal: req.signal },
        )

        let answered = false
        for await (const event of upstream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            answered ||= event.delta.text.trim().length > 0
            send("delta", { text: event.delta.text })
          }
        }

        const finalMessage = await upstream.finalMessage()
        const inTok = finalMessage.usage.input_tokens
        const outTok = finalMessage.usage.output_tokens
        const costUsd = (inTok * inputRate + outTok * outputRate) / 1_000_000
        console.log(
          `[sage] tier=${premium ? "PREMIUM" : "free"} tokens=${inTok}/${outTok} cost=$${costUsd.toFixed(5)} stop=${finalMessage.stop_reason}`,
        )
        if (answered) {
          send("done", {
            stopReason: finalMessage.stop_reason,
            inputTokens: inTok,
            outputTokens: outTok,
          })
        } else {
          send("error", { message: "There is no answer to this question. Try to phrase it differently." })
        }
      } catch (error) {
        // The reader left: the request to the provider is already aborted.
        if (readerLeft || req.signal.aborted) return
        const status = error instanceof Anthropic.APIError ? error.status : undefined
        console.error(`[sage] Anthropic request failed${status ? ` with HTTP ${status}` : ""}`)
        send("error", { message: "The answer provider is unavailable. Please try again." })
      } finally {
        if (!readerLeft) controller.close()
      }
    },
    cancel() {
      // Nobody reads the rest of the answer, so stop paying for it.
      readerLeft = true
      upstream?.abort()
    },
  })

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
    },
  })
}

function jsonError(
  status: number,
  error: string,
  extras?: Record<string, unknown>,
  headers?: Record<string, string>,
) {
  return Response.json({ error, ...extras }, { status, headers: { "cache-control": "no-store", ...headers } })
}
