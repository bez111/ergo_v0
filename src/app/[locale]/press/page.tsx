/**
 * Press kit / media assets page.
 *
 *   GET /<locale>/press
 *
 * One-stop landing for journalists, podcasters, conference organizers,
 * and integration partners. Surfaces:
 *   - Boilerplate descriptions (1-line, 1-paragraph, 3-paragraph)
 *   - Brand assets (logos, OG cards) with download links
 *   - Quick stats / talking points (manually curated)
 *   - Spokesperson channels + best contact path
 *   - Permission notes (what reuse is OK without asking)
 *
 * Static page, force-static — no live data, just polished copy.
 */

import type { Metadata } from "next"
import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { ArrowUpRight, Download, ExternalLink, Mail } from "lucide-react"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { siteConfig } from "@/config/site-config"
import { maximumSupplyErg } from "@/lib/protocol-facts"
import { DEFAULT_SHARE_IMAGE } from "@/lib/seo/share-image"

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: "Press kit: texts, logos, contacts",
  description:
    "Texts about Ergo and about paying AI agents on it, logos, facts and contacts for journalists.",
  alternates: { canonical: `${siteConfig.siteUrl}/press` },
  openGraph: {
    title: "Press kit — Ergo Blockchain",
    description:
      "Texts, logos, facts and contacts for journalists.",
    type: "website",
    images: [{ url: DEFAULT_SHARE_IMAGE, width: 1200, height: 630 }],
  },
  robots: { index: true, follow: true },
}

const BOILERPLATE = {
  oneLine:
    "Ergo is a proof-of-work blockchain with contracts that has run since 2019. Ergoblockchain.org shows how to pay AI agents on it only for accepted work.",
  oneParagraph:
    "Ergo is a proof-of-work blockchain that has run since July 2019, without an ICO, coins for investors or a premine. A contract on it can hold money until a condition is met. Ergoblockchain.org uses this for AI agents: the money for a job waits in a contract, the agent is paid when two of three reviewers accept the result, and the client takes the money back if they do not accept it by the deadline. The code is public. For now it is only for the test network, because nobody independent has audited it yet.",
  threeParagraph: [
    `Ergo (ERG) is a proof-of-work blockchain that has run since July 2019. There was no ICO, investors got no coins in advance, and there was no premine. There will never be more than ${maximumSupplyErg} ERG. Coins lie in separate boxes, as in Bitcoin, and a short program on every box says who may spend it and when.`,
    "Ergoblockchain.org is about paying AI agents on Ergo. The main site of Ergo is ergoplatform.org. A client and an agent agree on a job, a price, a deadline and three reviewers, and the money goes into a contract. When two of the three accept the result, the agent is paid. If they do not accept it by the deadline, the client takes the money back. No company holds the money in between, and the reviewers cannot send it anywhere else.",
    "The contract has less than 30 lines and a test for every rule. Everybody can try it in the browser or run the example on a computer. Until somebody independent has audited it, it is only for the test network. Ergo has nothing to do with the AI model of the same name that Amazon released in December 2026.",
  ],
}

const ASSETS: Array<{
  title: string
  desc: string
  href: string
  ext: string
  recommended?: boolean
}> = [
  {
    title: "Ergo logo (SVG, color)",
    desc: "Vector. Use on any background — both light and dark variants embedded.",
    href: "/logo-ergo.svg",
    ext: "svg",
    recommended: true,
  },
  {
    title: "Ergo logo (PNG, 512px)",
    desc: "Raster. For tools that don't accept SVG.",
    href: "/logo.png",
    ext: "png",
  },
  {
    title: "Preview picture (JPEG, 1200×630)",
    desc: "The picture that links to this site show in chats and social networks.",
    href: "/og/homepage.jpg",
    ext: "jpg",
  },
  {
    title: "Preview picture (SVG)",
    desc: "The same picture as vector graphics.",
    href: "/og-image.svg",
    ext: "svg",
  },
]

const TALKING_POINTS = [
  {
    title: "First the work, then the money",
    body:
      "With x402 the money moves together with the request, before anybody has seen the result. Here it waits until two of three reviewers accept the work.",
  },
  {
    title: "Two of three, without names",
    body:
      "The proof on the blockchain shows that two reviewers have accepted, not which two. Such signatures are part of the contract language of Ergo.",
  },
  {
    title: "What is not ready",
    body:
      "Nobody independent has audited the contract, so it is only for the test network. Credit between agents is a prototype.",
  },
  {
    title: "Others build for agents too",
    body:
      "We keep a list of projects for AI agents on Ergo and say how far each of them is. It is at ergoblockchain.org/agent-economy/projects.",
  },
]

const SPOKESPEOPLE = [
  {
    label: "General + technical questions",
    contact: "https://github.com/ergoplatform",
    via: "GitHub Discussions",
  },
  {
    label: "This site and the contract for agents",
    contact: "https://github.com/bez111/ergo_v0",
    via: "GitHub",
  },
  {
    label: "Press / partnerships",
    contact: "press@ergoplatform.org",
    via: "Email",
  },
]

export default function PressKitPage() {
  return (
    <BackgroundWrapper>
      <article className="min-h-screen text-gray-200 px-4 py-12 md:py-16">
        <div className="max-w-4xl mx-auto">
          <Breadcrumbs
            items={[{ name: "Press kit", href: "/press" }]}
          />

          <header className="mt-8 mb-12">
            <div className="text-[10px] uppercase tracking-[0.25em] text-orange-400 font-mono mb-3">
              Media · partners · journalists
            </div>
            <h1 className="text-3xl md:text-5xl font-bold text-white font-mono leading-tight tracking-tight mb-4">
              Press kit
            </h1>
            <p className="text-base md:text-lg text-gray-300 leading-relaxed max-w-3xl">
              Texts, logos and facts that you may use without asking. Please
              name the source. If something is missing, write to one of the
              contacts at the bottom.
            </p>
          </header>

          <Section title="Texts about Ergo">
            <Block label="One-line">
              <p className="text-gray-300 leading-relaxed">{BOILERPLATE.oneLine}</p>
            </Block>
            <Block label="One paragraph">
              <p className="text-gray-300 leading-relaxed">{BOILERPLATE.oneParagraph}</p>
            </Block>
            <Block label="Three paragraphs (long-form)">
              {BOILERPLATE.threeParagraph.map((p, i) => (
                <p key={i} className="text-gray-300 leading-relaxed mb-3 last:mb-0">
                  {p}
                </p>
              ))}
            </Block>
          </Section>

          <Section title="Logos and pictures">
            <div className="grid sm:grid-cols-2 gap-4">
              {ASSETS.map((a) => (
                <a
                  key={a.href}
                  href={a.href}
                  download
                  className={`flex flex-col gap-3 p-4 rounded-2xl border transition-colors ${
                    a.recommended
                      ? "border-orange-500/30 bg-orange-500/[0.03] hover:border-orange-500/50"
                      : "border-white/8 bg-white/[0.02] hover:border-orange-500/30"
                  }`}
                >
                  <div className="aspect-[2/1] rounded-lg bg-black/40 border border-white/5 overflow-hidden flex items-center justify-center">
                    <Image
                      src={a.href}
                      alt={a.title}
                      width={400}
                      height={200}
                      className="max-w-[80%] max-h-[80%] object-contain"
                      unoptimized
                    />
                  </div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-bold text-white text-sm">{a.title}</div>
                      <div className="text-xs text-gray-400 mt-0.5">{a.desc}</div>
                    </div>
                    <span className="shrink-0 inline-flex items-center gap-1 text-[10px] uppercase tracking-widest font-mono text-orange-300">
                      <Download className="w-3 h-3" /> {a.ext}
                    </span>
                  </div>
                </a>
              ))}
            </div>
            <p className="mt-4 text-xs text-gray-400 font-mono">
              All assets above are released for editorial reuse. Don&apos;t alter
              the wordmark; brand color is{" "}
              <code className="text-orange-300">#ff8800</code>; preferred type
              is JetBrains Mono for code, Inter for UI.
            </p>
          </Section>

          <Section title="In short">
            <div className="grid md:grid-cols-2 gap-3">
              {TALKING_POINTS.map((t) => (
                <div
                  key={t.title}
                  className="p-4 rounded-xl border border-white/8 bg-white/[0.015]"
                >
                  <div className="text-[11px] uppercase tracking-widest text-orange-400 font-mono mb-2">
                    {t.title}
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed">{t.body}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section title="A payment you can look at">
            <div className="rounded-2xl border border-orange-500/20 bg-orange-500/[0.04] p-5">
              <p className="text-sm text-gray-300 leading-relaxed mb-4">
                Sage, the assistant on this site, answers harder questions for test
                coins. This was its first paid answer, on the test network in May
                2026. It is a separate demo without reviewers.
              </p>
              <div className="flex flex-wrap gap-2">
                <a
                  href="https://www.ergoblockchain.org/r/sage/f697e4841dd9a0c689d0b83a311130b85a0cfbab123230a6c40284b44c4cafef"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono uppercase tracking-widest text-black bg-orange-500 hover:bg-orange-400 px-3 py-1.5 rounded-md transition-colors inline-flex items-center gap-1"
                >
                  Public receipt <ArrowUpRight className="w-3 h-3" />
                </a>
                <a
                  href="https://testnet.ergoplatform.com/transactions/f697e4841dd9a0c689d0b83a311130b85a0cfbab123230a6c40284b44c4cafef"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono uppercase tracking-widest text-orange-300 hover:text-orange-200 px-3 py-1.5 rounded-md border border-orange-500/30 hover:border-orange-500/50 inline-flex items-center gap-1"
                >
                  Explorer <ExternalLink className="w-3 h-3" />
                </a>
                <Link
                  href="/agent-economy/live"
                  className="text-xs font-mono uppercase tracking-widest text-orange-300 hover:text-orange-200 px-3 py-1.5 rounded-md border border-orange-500/30 hover:border-orange-500/50 inline-flex items-center gap-1"
                >
                  Sage right now
                </Link>
              </div>
            </div>
          </Section>

          <Section title="Contacts">
            <div className="space-y-2">
              {SPOKESPEOPLE.map((s) => (
                <a
                  key={s.label}
                  href={s.contact.startsWith("http") ? s.contact : `mailto:${s.contact}`}
                  target={s.contact.startsWith("http") ? "_blank" : undefined}
                  rel={s.contact.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="flex items-center gap-3 p-4 rounded-xl border border-white/8 bg-white/[0.015] hover:border-orange-500/30 transition-colors"
                >
                  <Mail className="w-4 h-4 text-orange-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-white">{s.label}</div>
                    <div className="text-xs text-gray-400 font-mono mt-0.5 truncate">
                      {s.contact}
                    </div>
                  </div>
                  <span className="text-[10px] uppercase tracking-widest font-mono text-gray-400 shrink-0">
                    {s.via}
                  </span>
                </a>
              ))}
            </div>
          </Section>

          <footer className="text-xs text-gray-400 font-mono mt-16 pt-8 border-t border-white/5">
            <p>
              Last updated 2026-12-26. Page is canonical at{" "}
              <Link href="/press" className="text-orange-400 hover:text-orange-300">
                ergoblockchain.org/press
              </Link>
              .
            </p>
          </footer>
        </div>
      </article>
    </BackgroundWrapper>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-12">
      <h2 className="text-xs uppercase tracking-[0.25em] text-orange-400 font-mono mb-5">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  )
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="p-5 rounded-2xl border border-white/8 bg-white/[0.015]">
      <div className="text-[10px] uppercase tracking-widest text-gray-400 font-mono mb-3">
        {label}
      </div>
      {children}
    </div>
  )
}
