import { AnalyticsPreference } from "@/components/analytics/consent"
import type { Metadata } from "next"
import { getAlternates, getCanonicalUrl } from "@/lib/seo"
import { siteConfig } from "@/config/site-config"
import { DEFAULT_SHARE_IMAGE } from "@/lib/seo/share-image"

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params
  return {
    title: "Privacy Policy",
    description: "How ergoblockchain.org collects, uses, and protects information. Cookies, analytics, third-party services, and your rights.",
    alternates: getAlternates("/legal/privacy", locale),
    openGraph: {
      type: "article",
      url: getCanonicalUrl("/legal/privacy", locale),
      siteName: "Ergo Blockchain",
      title: "Privacy Policy",
      images: [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630 }],
    },
    robots: { index: true, follow: true },
  }
}

const LAST_UPDATED = "2026-11-30"
const CONTACT_EMAIL = "privacy@ergoplatform.org"

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-black text-white">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
        <header className="mb-10">
          <p className="text-orange-400 font-mono text-xs uppercase tracking-widest mb-3">Legal</p>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">Privacy Policy</h1>
          <p className="text-neutral-400 text-sm">Last updated: {LAST_UPDATED}</p>
          <AnalyticsPreference />
        </header>

        <div className="prose prose-invert max-w-none space-y-6 text-neutral-300 leading-relaxed">
          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">1. Scope</h2>
            <p>
              This Privacy Policy applies to <a href={siteConfig.siteUrl} className="text-orange-400 underline underline-offset-2">{siteConfig.siteUrl}</a> (the &quot;Site&quot;).
              The Site is an informational and educational resource about the open-source Ergo blockchain protocol.
              The Site does not custody funds, does not require user accounts, and is not a financial service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">2. Information We Collect</h2>
            <p>The Site collects minimal information:</p>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Analytics:</strong> With your permission, Google Analytics 4 measures page visits, feature usage and device information. Analytics is off by default.</li>
              <li><strong>Newsletter:</strong> If you subscribe, your email is stored by our newsletter provider (Beehiiv). You can unsubscribe anytime.</li>
              <li><strong>Server logs:</strong> Hosted by Vercel — standard request logs (IP, user agent, timestamp) retained per Vercel&apos;s policy.</li>
              <li><strong>Cookies:</strong> A functional cookie stores locale preference (NEXT_LOCALE). Google Analytics may set measurement cookies when you opt in. Your choice is saved in this browser.</li>
            </ul>
            <h3 id="sage" className="text-xl font-semibold text-white mt-6 mb-2">Sage chat and testnet payments</h3>
            <p>Sage sends your message and recent conversation history to Anthropic to generate an answer. The chat widget saves up to 30 messages in this browser. Use Reset conversation to clear that history. A private quote is kept in the current tab so that you can retry payment verification after reloading. Keep secrets and personal information out of chat. Sage records operational data such as request status, model usage and payment identifiers.</p>
            <p>If you pay for a premium answer, the service verifies your Ergo testnet Note and stores a receipt in Vercel Blob. Anyone with the receipt link can see payment amounts, transaction and Note identifiers, a task commitment, and related blockchain activity. New receipts and Note redemptions use an opaque commitment in place of the question. Keep the original quote private to recover access after a retry.</p>
            <p>Older receipts may contain question text in private storage. Their public receipt pages expose payment evidence and hashes. Historical transactions and previously shared copies may still contain the original question. A blockchain transaction is permanent.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">3. Third Parties</h2>
            <ul className="list-disc list-inside space-y-2 ml-4">
              <li><strong>Vercel</strong> — hosting (<a href="https://vercel.com/legal/privacy-policy" className="text-orange-400 underline underline-offset-2" target="_blank" rel="noopener noreferrer">privacy</a>)</li>
              <li><strong>Anthropic</strong> processes messages for Sage. <a href="https://www.anthropic.com/legal/privacy" className="text-orange-400 underline underline-offset-2">Privacy policy</a></li>
              <li><strong>Google Analytics</strong> — anonymized analytics (<a href="https://policies.google.com/privacy" className="text-orange-400 underline underline-offset-2" target="_blank" rel="noopener noreferrer">privacy</a>)</li>
              <li><strong>Beehiiv</strong> — newsletter subscriptions (<a href="https://www.beehiiv.com/tou/privacy" className="text-orange-400 underline underline-offset-2" target="_blank" rel="noopener noreferrer">privacy</a>)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">4. Your Rights</h2>
            <p>
              Under GDPR, CCPA, and similar laws, you may request access to, correction of, or deletion of any personal data we hold about you.
              You can withdraw analytics permission using the control above.
              For newsletter data, you can unsubscribe via the link in any email or contact us at <a href={`mailto:${CONTACT_EMAIL}`} className="text-orange-400 underline underline-offset-2">{CONTACT_EMAIL}</a>.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">5. Children</h2>
            <p>The Site is not directed to children under 13. We do not knowingly collect data from children.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">6. Changes</h2>
            <p>We may update this policy. The &quot;Last updated&quot; date at the top reflects the current version.</p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mt-8 mb-3">7. Contact</h2>
            <p>
              Privacy questions: <a href={`mailto:${CONTACT_EMAIL}`} className="text-orange-400 underline underline-offset-2">{CONTACT_EMAIL}</a>
            </p>
          </section>
        </div>
      </article>
    </div>
  )
}
