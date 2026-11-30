import type { SageBuyerQuote } from "./types"

const KEY = "sage:buyer-quote-v2"

interface SavedQuote {
  questionDigest: string
  quote: SageBuyerQuote
  submitted: boolean
}

async function questionDigest(question: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(question.trim()))
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, "0")).join("")
}

/** A page reload in the same tab can resume verification without issuing a second Note. */
export async function loadBuyerQuote(question: string): Promise<SageBuyerQuote | null> {
  try {
    const raw = sessionStorage.getItem(KEY)
    if (!raw) return null
    const saved: SavedQuote = JSON.parse(raw)
    const end = Date.parse(saved.quote.expiresAt) + (saved.submitted ? 30 * 60_000 : 0)
    if (end > Date.now() && saved.questionDigest === await questionDigest(question)) return saved.quote
  } catch {
    // Storage is optional on a private or restricted browser.
  }
  return null
}

export async function saveBuyerQuote(question: string, quote: SageBuyerQuote, submitted = false) {
  try {
    const saved: SavedQuote = { questionDigest: await questionDigest(question), quote, submitted }
    sessionStorage.setItem(KEY, JSON.stringify(saved))
  } catch {
    // Verification in the current page still works when browser storage is unavailable.
  }
}
