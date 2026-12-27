import { getTranslations, setRequestLocale } from "next-intl/server"
import { DemoNotice } from "@/components/agents/demo-notice"
import { siteConfig } from "@/config/site-config"
import { getEndpointUsage } from "@/lib/agent-economy/endpoint-usage"
import type { Metadata } from "next"
import type { ReactNode } from "react"
import {
  ArrowRight,
  Bot,
  Database,
  ExternalLink,
  FileJson2,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Link } from "@/i18n/navigation"
import { agentServiceRegistry, type AgentService } from "@/lib/agent-economy/agent-market"
import { getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { JsonLd } from "@/components/seo/json-ld"

const BASE_URL = "https://www.ergoblockchain.org"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tr = await getTranslations({ locale, namespace: "developerTools.registry" })

  return {
    title: tr("agentServiceRegistryErgo"),
    description:
      tr("bootstrapRegistryForErgoAutonomousWorkServicesCapabilities"),
    robots: { index: false, follow: true },
    alternates: getAlternates("/agents/registry", locale),
    openGraph: {
      title: tr("ergoAgentServiceRegistry"),
      description:
        tr("machineReadableServiceRegistryForTheErgoAgent"),
      url: getCanonicalUrl("/agents/registry", locale),
      siteName: "Ergo Blockchain",
      images: [
        {
          url: `${BASE_URL}/og/agent-economy.jpg`,
          width: 1200,
          height: 630,
          alt: tr("ergoAgentServiceRegistry"),
        },
      ],
      type: "website",
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: tr("ergoAgentServiceRegistry"),
      description:
        tr("capabilitiesAcceptedPaymentRailsPredicatesReceiptSchemasAnd"),
      images: [`${BASE_URL}/og/agent-economy.jpg`],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
    other: {
      "ai-content-type": "agent-service-registry",
      "ai-topic": "Ergo agent services, service manifest, autonomous work clearing, receipt-backed provider registry",
    },
  }
}

export default async function AgentServiceRegistryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const canonical = getCanonicalUrl("/agents/registry", locale)
  const inLanguage = Intl.getCanonicalLocales(locale)[0]
  const tr = await getTranslations({ locale, namespace: "developerTools.registry" })
  const registryJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        inLanguage,
        name: tr("ergoAgentServiceRegistry"),
        url: canonical,
        description:
          tr("bootstrapRegistryForAutonomousWorkServicesAndTool"),
      },
      {
        "@type": "Dataset",
        "@id": `${canonical}#dataset`,
        name: tr("ergoAgentServiceRegistry"),
        description: tr("bootstrapRegistryForAutonomousWorkServicesAndTool"),
        inLanguage,
        url: agentServiceRegistry.canonical,
        distribution: [
          {
            "@type": "DataDownload",
            name: tr("agentServiceRegistryJSON"),
            contentUrl: agentServiceRegistry.canonical,
            encodingFormat: "application/json",
          },
          {
            "@type": "DataDownload",
            name: tr("agentServiceRegistrySchema"),
            contentUrl: agentServiceRegistry.schema,
            encodingFormat: "application/schema+json",
          },
        ],
      },
    ],
  }

  const registry = agentServiceRegistry

  return (
    <BackgroundWrapper>
      <DemoNotice draft />
      <div className="min-h-screen text-white">
        <JsonLd data={registryJsonLd} />

        <section className="relative overflow-hidden px-4 pb-12 pt-28 sm:px-6 lg:px-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/70 to-transparent" />
          <div className="mx-auto max-w-7xl">
            <Breadcrumbs
              items={[
                { name: tr("agents"), href: "/agents" },
                { name: tr("registry"), href: "/agents/registry" },
              ]}
              className="mb-8"
            />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-end">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-black/70 px-3 py-1.5">
                  <Database className="h-3.5 w-3.5 text-orange-300" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-orange-300">
                    {tr("agentServiceRegistry")}
                  </span>
                </div>
                <h1 className="mt-6 max-w-5xl text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-7xl">
                  {tr("servicesAgentsCanInspectBeforeTheyBuyOr")}
                </h1>
                <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                  {tr("theRegistryTurnsCapabilitiesIntoContractsWhatA")}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <RegistryLink
                    href="/api/agents/registry"
                    className="inline-flex items-center gap-2 rounded-lg border border-orange-500 bg-orange-500 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-black transition-colors hover:bg-orange-400"
                  >
                    {tr("registryJSON")}
                    <FileJson2 className="h-4 w-4" />
                  </RegistryLink>
                  <RegistryLink
                    href="/.well-known/ergo-agent-registry.json"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/70 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("wellKnown")}
                    <FileJson2 className="h-4 w-4" />
                  </RegistryLink>
                  <RegistryLink
                    href="/agent-economy/agent-service-registry.schema.v0.json"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/70 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("schema")}
                    <FileJson2 className="h-4 w-4" />
                  </RegistryLink>
                  <RegistryLink
                    href="/agents/publish"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/70 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("publishService")}
                    <ArrowRight className="h-4 w-4" />
                  </RegistryLink>
                  <RegistryLink
                    href="/agents/reputation"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/70 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("reputationGraph")}
                    <ArrowRight className="h-4 w-4" />
                  </RegistryLink>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/80 p-5 shadow-2xl shadow-black/40">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                      {tr("registryPosture")}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {tr("registryStatus")}
                    </div>
                  </div>
                  <LockKeyhole className="h-9 w-9 text-orange-300" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                  {tr("recommendedSummary")}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Metric label={tr("services")} value={String(registry.counts.services_total)} />
                  <Metric label={tr("live")} value={String(registry.counts.live_testnet)} />
                  <Metric label={tr("templates")} value={String(registry.counts.reference_templates)} />
                  <Metric label={tr("mainnet")} value="0" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-black/55 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow={tr("publishableManifest")}
              title={tr("aServiceEntryMustBeInspectableBeforeIt")}
              body={tr("theFirstRegistryIsIntentionallyConservativeEntriesCan")}
            />
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <PolicyCard title={tr("requiredFields")} values={registry.registry_policy.required_provider_fields} />
              <PolicyCard title={tr("entryTypes")} values={registry.registry_policy.publishable_entry_types} />
              <PolicyCard title={tr("forbiddenClaims")} values={registry.registry_policy.forbidden_claims.map((_, i) => tr(`forbidden.item${i + 1}`))} danger />
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow={tr("bootstrapServices")}
              title={tr("liveSurfacesFirstProviderMarketNext")}
              body={tr("theseEntriesAreTheFirstPracticalBridgeFrom")}
            />
            <div className="mt-8 grid gap-5 lg:grid-cols-2">
              {registry.services.map((service) => (
                <ServiceCard key={service.id} service={service} tr={tr} />
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-white/5 bg-black/70 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl rounded-lg border border-orange-500/25 bg-orange-500/[0.07] p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-3xl">
                <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-orange-300">
                  <ShieldCheck className="h-4 w-4" />
                  {tr("nextProviderStep")}
                </div>
                <h2 className="mt-3 text-2xl font-bold text-white">
                  {tr("publishFirstServiceThenEarnFirstReceiptBacked")}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                  {tr("theNextLayerIsAProviderOnboardingFlow")}
                </p>
              </div>
              <RegistryLink
                href="/agents/publish"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-orange-500 bg-orange-500 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-black transition hover:bg-orange-400"
              >
                {tr("publishService")}
                <ArrowRight className="h-4 w-4" />
              </RegistryLink>
            </div>
          </div>
        </section>
      </div>
    </BackgroundWrapper>
  )
}

type RegistryTranslator = Awaited<ReturnType<typeof getTranslations<"developerTools.registry">>>

function ServiceCard({ service, tr }: { service: AgentService; tr: RegistryTranslator }) {
  return (
    <div className="rounded-lg border border-white/10 bg-black/80 p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-orange-300/80">
            {service.category}
          </div>
          <h3 className="mt-2 text-2xl font-semibold text-white">{tr(`entries.${service.id}.name`)}</h3>
        </div>
        <StatusPill status={service.status} />
      </div>
      <p className="mt-4 text-sm leading-relaxed text-neutral-400">{tr(`entries.${service.id}.summary`)}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <MiniPanel label={tr("pricing")} value={`${service.pricing.mode} / ${service.pricing.currency}`} />
        <MiniPanel label={tr("rails")} value={service.accepted_payment.rails.join(", ")} />
        <MiniPanel label={tr("taskHash")} value={service.predicate_requirements.task_hash} />
        <MiniPanel label={tr("expiryBlocks")} value={String(service.predicate_requirements.max_expiry_blocks)} />
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {service.capabilities.map((capability) => (
          <span
            key={capability}
            className="rounded-full border border-white/10 bg-white/[0.035] px-3 py-1 text-xs text-neutral-300"
          >
            {capability}
          </span>
        ))}
      </div>

      <div className="mt-5 space-y-2">
        {Object.entries(service.endpoints).slice(0, 4).map(([label, href]) => {
          const usage = getEndpointUsage(href)
          if (usage) {
            return (
              <div key={label} className="rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-neutral-300">
                <span className="capitalize">{label.replace(/_/g, " ")}</span> <code className="break-all">{usage}</code>
              </div>
            )
          }
          return (
            <RegistryLink
              key={label}
              href={href}
              className="flex min-w-0 items-center gap-2 rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-xs text-neutral-300 transition hover:border-orange-500/35 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0 text-orange-300" />
              <span className="shrink-0 capitalize">{label.replace(/_/g, " ")}</span>
              <span className="min-w-0 truncate font-mono text-neutral-400">{shortUrl(href)}</span>
            </RegistryLink>
          )
        })}
      </div>
    </div>
  )
}

function SectionHeader({
  eyebrow,
  title,
  body,
}: {
  eyebrow: string
  title: string
  body: string
}) {
  return (
    <div>
      <div className="font-mono text-[11px] uppercase tracking-[0.22em] text-orange-300/80">
        {eyebrow}
      </div>
      <h2 className="mt-3 max-w-4xl text-3xl font-bold leading-tight text-white md:text-4xl">
        {title}
      </h2>
      <p className="mt-4 max-w-3xl text-base leading-relaxed text-neutral-400">{body}</p>
    </div>
  )
}

function PolicyCard({
  title,
  values,
  danger = false,
}: {
  title: string
  values: readonly string[]
  danger?: boolean
}) {
  return (
    <div className={`rounded-lg border p-5 ${danger ? "border-red-400/25 bg-red-500/[0.06]" : "border-white/10 bg-black/75"}`}>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <div className="mt-4 space-y-2">
        {values.map((value) => (
          <div key={value} className="flex gap-2 text-sm text-neutral-300">
            <Bot className="mt-0.5 h-4 w-4 shrink-0 text-orange-300" />
            <span>{value}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.035] p-3">
      <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{label}</div>
      <div className="mt-1 font-mono text-sm text-orange-100">{value}</div>
    </div>
  )
}

function MiniPanel({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.035] p-3">
      <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{label}</div>
      <div className="mt-2 break-words text-sm leading-relaxed text-neutral-300">{value}</div>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const live = status.includes("live")
  return (
    <span
      className={`rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.18em] ${
        live
          ? "border-orange-500/30 bg-orange-500/10 text-orange-200"
          : "border-cyan-400/25 bg-cyan-400/10 text-cyan-100"
      }`}
    >
      {status.replace(/_/g, " ")}
    </span>
  )
}

function RegistryLink({
  href,
  className,
  children,
}: {
  href: string
  className?: string
  children: ReactNode
}) {
  const isDirectSurface =
    href.startsWith("http") ||
    href.startsWith("/api/") ||
    href.startsWith("/.well-known/") ||
    href.endsWith(".json")

  if (isDirectSurface) {
    return (
      <a href={href} className={className} target="_blank" rel="noreferrer">
        {children}
      </a>
    )
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  )
}

function shortUrl(value: string) {
  return value.replace("https://www.ergoblockchain.org", "").replace("https://mcp.ergoblockchain.org", "mcp:")
}
