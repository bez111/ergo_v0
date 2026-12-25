import "server-only"
import { siteConfig } from "@/config/site-config"

export interface NewsletterSource {
  source: string
  medium: string
  campaign: string
  referringSite?: string
}

export type SubscribeResult =
  | { ok: true }
  | { ok: false; reason: "not_configured" | "invalid_email" | "unavailable"; detail?: string }

/** Add an address to the Beehiiv publication. An existing subscriber counts as a success. */
export async function subscribeToNewsletter(email: string, from: NewsletterSource): Promise<SubscribeResult> {
  const { beehiivApiKey, beehiivPublicationId, siteUrl } = siteConfig
  if (!beehiivApiKey || !beehiivPublicationId) return { ok: false, reason: "not_configured" }

  try {
    const response = await fetch(
      `https://api.beehiiv.com/v2/publications/${encodeURIComponent(beehiivPublicationId)}/subscriptions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${beehiivApiKey}` },
        body: JSON.stringify({
          email,
          reactivate_existing: false,
          send_welcome_email: true,
          utm_source: from.source,
          utm_medium: from.medium,
          utm_campaign: from.campaign,
          referring_site: from.referringSite ?? siteUrl,
        }),
        signal: AbortSignal.timeout(10_000),
      },
    )
    if (response.ok) return { ok: true }

    const detail = errorMessage(await response.json().catch(() => null)) ?? `HTTP ${response.status}`
    if (/already (subscribed|exists)/i.test(detail)) return { ok: true }
    const invalidEmail = response.status >= 400 && response.status < 500 && /email/i.test(detail)
    return { ok: false, reason: invalidEmail ? "invalid_email" : "unavailable", detail }
  } catch (error) {
    return { ok: false, reason: "unavailable", detail: error instanceof Error ? error.message : "network error" }
  }
}

/** Beehiiv answers with { errors: [{ message, code }] }. */
function errorMessage(body: unknown): string | undefined {
  const errors = (body as { errors?: unknown } | null)?.errors
  if (!Array.isArray(errors)) return undefined
  return errors.map((error) => error?.message).filter((message) => typeof message === "string").join("; ") || undefined
}
