import { getTranslations, setRequestLocale } from "next-intl/server"
import { DemoNotice } from "@/components/agents/demo-notice"
import { siteConfig } from "@/config/site-config"
import type { Metadata } from "next"
import type { ReactNode } from "react"
import {
  ArrowRight,
  BadgeCheck,
  FileJson2,
  Fingerprint,
  KeyRound,
  LockKeyhole,
  Network,
  ReceiptText,
  ShieldCheck,
  SlidersHorizontal,
  WalletCards,
  XCircle,
  type LucideIcon,
} from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Link } from "@/i18n/navigation"
import { ergoConnectBoundary } from "@/lib/agent-economy/ergo-connect"
import { getAlternates, getCanonicalUrl, getOgLocale } from "@/lib/seo"
import { JsonLd } from "@/components/seo/json-ld"

const BASE_URL = "https://www.ergoblockchain.org"
const PATH = "/build/ergo-connect"

const flowIcons: LucideIcon[] = [
  WalletCards,
  Fingerprint,
  SlidersHorizontal,
  Network,
  ShieldCheck,
  KeyRound,
  BadgeCheck,
  ReceiptText,
]

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const tr = await getTranslations({ locale, namespace: "developerTools.ergoConnect" })

  return {
    title: tr("ergoConnectWalletBoundaryErgo"),
    description:
      tr("aTrustConnectStyleCAIPNativeWalletBoundarySpec"),
    alternates: getAlternates(PATH, locale),
    openGraph: {
      title: tr("ergoConnectWalletBoundary"),
      description:
        tr("connectWalletsDelegateSafelySignOnlyPolicyApproved"),
      url: getCanonicalUrl(PATH, locale),
      siteName: "Ergo Blockchain",
      images: [
        {
          url: `${BASE_URL}/og/agent-economy.jpg`,
          width: 1200,
          height: 630,
          alt: tr("ergoConnectWalletBoundaryForAutonomousWork"),
        },
      ],
      type: "website",
      locale: getOgLocale(locale),
    },
    twitter: {
      card: "summary_large_image",
      title: tr("ergoConnectWalletBoundary"),
      description:
        tr("walletPolicyErgoAuthErgoPayReceiptExpectationsAndSafe"),
      images: [`${BASE_URL}/og/agent-economy.jpg`],
      creator: siteConfig.twitterHandle,
      site: siteConfig.twitterHandle,
    },
    other: {
      "ai-content-type": "wallet-boundary-spec",
      "ai-topic":
        "ErgoConnect, CAIP Ergo namespace, wallet policy, ErgoAuth, ErgoPay, autonomous work clearing, receipt-backed settlement",
    },
  }
}

export default async function ErgoConnectPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  setRequestLocale(locale)
  const canonical = getCanonicalUrl(PATH, locale)
  const inLanguage = Intl.getCanonicalLocales(locale)[0]
  const tr = await getTranslations({ locale, namespace: "developerTools.ergoConnect" })
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${canonical}#webpage`,
        inLanguage,
        name: tr("ergoConnectWalletBoundary"),
        url: canonical,
        description:
          tr("aTestnetFirstWalletBoundarySpecForAutonomous"),
      },
      {
        "@type": "SoftwareApplication",
        "@id": `${canonical}#software`,
        name: "ErgoConnect",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Web",
        description: tr("aTestnetFirstWalletBoundarySpecForAutonomous"),
        inLanguage,
        softwareVersion: ergoConnectBoundary.version,
        url: canonical,
      },
      {
        "@type": "Dataset",
        "@id": `${canonical}#manifest`,
        name: tr("ergoConnectWalletBoundaryManifest"),
        description: tr("aTestnetFirstWalletBoundarySpecForAutonomous"),
        inLanguage,
        url: ergoConnectBoundary.canonical,
        distribution: [
          {
            "@type": "DataDownload",
            name: tr("ergoConnectManifestJSON"),
            contentUrl: ergoConnectBoundary.canonical,
            encodingFormat: "application/json",
          },
          {
            "@type": "DataDownload",
            name: tr("ergoConnectSchema"),
            contentUrl: ergoConnectBoundary.schema,
            encodingFormat: "application/schema+json",
          },
        ],
      },
    ],
  }

  const spec = ergoConnectBoundary
  const visibleFlow = spec.flow.slice(0, 8)

  return (
    <BackgroundWrapper>
      <DemoNotice />
      <div className="min-h-screen text-white">
        <JsonLd data={jsonLd} />

        <section className="relative overflow-hidden border-b border-white/10 px-4 pb-14 pt-28 sm:px-6 lg:px-8">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-400/70 to-transparent" />
          <div className="mx-auto max-w-7xl">
            <Breadcrumbs
              items={[
                { name: tr("build"), href: "/build" },
                { name: "ErgoConnect", href: PATH },
              ]}
              className="mb-8"
            />

            <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:items-end">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-black/70 px-3 py-1.5">
                  <WalletCards className="h-3.5 w-3.5 text-orange-300" />
                  <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-orange-300">
                    {tr("walletBoundaryForAgents")}
                  </span>
                </div>
                <h1 className="mt-6 max-w-5xl text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-7xl">
                  {tr("connectWalletsDelegateSafelySettleWithProof")}
                </h1>
                <p className="mt-6 max-w-3xl text-lg leading-relaxed text-neutral-300">
                  {tr("ergoConnectDefinesTheBoundaryBetweenAHumanControlled")}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <BuildLink
                    href="/.well-known/ergo-connect.json"
                    className="inline-flex items-center gap-2 rounded-lg border border-orange-500 bg-orange-500 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-black transition-colors hover:bg-orange-400"
                  >
                    {tr("manifestJSON")}
                    <FileJson2 className="h-4 w-4" />
                  </BuildLink>
                  <BuildLink
                    href="/agent-economy/ergo-connect.schema.v0.json"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/70 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("schema")}
                    <FileJson2 className="h-4 w-4" />
                  </BuildLink>
                  <BuildLink
                    href="/build/agent-payments/policy-playground"
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-black/70 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-neutral-200 transition-colors hover:border-orange-500/45 hover:bg-orange-500/10"
                  >
                    {tr("policyPlayground")}
                    <ArrowRight className="h-4 w-4" />
                  </BuildLink>
                </div>
              </div>

              <div className="rounded-lg border border-white/10 bg-black/80 p-5 shadow-2xl shadow-black/40">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                      {tr("currentPosture")}
                    </div>
                    <div className="mt-1 text-2xl font-bold text-white">
                      {tr("specStatus")}
                    </div>
                  </div>
                  <LockKeyhole className="h-9 w-9 text-orange-300" />
                </div>
                <p className="mt-4 text-sm leading-relaxed text-neutral-400">
                  {tr("claims.public_language")}
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Metric label={tr("network")} value={spec.posture.network} />
                  <Metric label={tr("mainnet")} value={tr("closed")} />
                  <Metric label={tr("custody")} value={tr("false")} />
                  <Metric label={tr("signing")} value={tr("walletBoundary")} />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-white/5 bg-black/55 px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-5 lg:grid-cols-3">
            <LanguagePanel
              icon={ShieldCheck}
              title={tr("safeClaim")}
              body={tr("claims.safe_claim")}
              tone="orange"
            />
            <LanguagePanel
              icon={XCircle}
              title={tr("doNotClaim")}
              body={tr("claims.do_not_claim")}
              tone="red"
            />
            <LanguagePanel
              icon={LockKeyhole}
              title={tr("securityLine")}
              body={tr("agentsCreateIntentsAndRequestPolicyChecksThey")}
              tone="neutral"
            />
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow={tr("signingPath")}
              title={tr("theWalletSignsOneApprovedActionNotAn")}
              body={tr("ergoConnectTurnsAgentAutonomyIntoReviewableStagesProve")}
            />
            <div className="mt-8 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
              {visibleFlow.map((step, index) => {
                const Icon = flowIcons[index] ?? ShieldCheck
                return (
                  <div key={step} className="rounded-lg border border-white/10 bg-black/75 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-orange-500/25 bg-orange-500/10">
                        <Icon className="h-5 w-5 text-orange-300" />
                      </div>
                      <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-neutral-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-white">{tr(`flow.item${index + 1}`)}</h2>
                  </div>
                )
              })}
            </div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-black/55 px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <div>
              <SectionHeader
                eyebrow={tr("cAIPNamespace")}
                title={tr("ergoCanBeDescribedInChainAgnosticAgent")}
                body={tr("thePointIsNotToClaimAFinished")}
              />
              <div className="mt-8 rounded-lg border border-white/10 bg-black/80 p-5">
                <CodeLine label={tr("namespace")} value={spec.caip.namespace} />
                <CodeLine label={tr("mainnetCaption")} value={spec.caip.mainnet} />
                <CodeLine label={tr("testnet")} value={spec.caip.testnet} />
                <CodeLine label={tr("account")} value={spec.caip.account_format} />
                <CodeLine label={tr("asset")} value={spec.caip.asset_format} />
              </div>
            </div>

            <div>
              <SectionHeader
                eyebrow={tr("signingSurfaces")}
                title={tr("proofHandoffPolicy")}
                body={tr("eachSurfaceHasADifferentRoleKeepingThem")}
              />
              <div className="mt-8 grid gap-3">
                {spec.signing_surfaces.map((surface) => (
                  <div key={surface.id} className="rounded-lg border border-white/10 bg-black/75 p-5">
                    <h3 className="text-lg font-semibold text-white">{tr(`surfaces.${surface.id}.label`)}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-neutral-400">{tr(`surfaces.${surface.id}.role`)}</p>
                    <p className="mt-3 rounded-md border border-orange-500/20 bg-orange-500/[0.06] px-3 py-2 text-xs leading-relaxed text-orange-100">
                      {tr(`surfaces.${surface.id}.custody_boundary`)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow={tr("capabilityContract")}
              title={tr("capabilitiesAreUsefulOnlyIfTheBoundaryIs")}
              body={tr("theseAreTheCallablePiecesAgentsAndDeveloper")}
            />
            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {spec.capabilities.map((capability) => (
                <div key={capability.id} className="rounded-lg border border-white/10 bg-black/75 p-5">
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-orange-300/80">
                    {capability.id}
                  </div>
                  <h3 className="mt-2 text-lg font-semibold text-white">{tr(`capabilities.${capability.id}.label`)}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                    {tr(`capabilities.${capability.id}.description`)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-y border-white/5 bg-black/55 px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div>
              <SectionHeader
                eyebrow={tr("policyDemo")}
                title={tr("agentCannotSpendUnlessPolicyAllows")}
                body={tr("thisIsTheFirstDemoErgoConnectShouldMake")}
              />
              <div className="mt-8 grid gap-3">
                <DemoPanel label={tr("allowCase")} value={tr("demoCases.allow_case")} tone="allow" />
                <DemoPanel label={tr("denyCase")} value={tr("demoCases.deny_case")} tone="deny" />
                <DemoPanel label={tr("expectedResult")} value={tr("demoCases.expected_result")} tone="neutral" />
              </div>
            </div>

            <div className="rounded-lg border border-white/10 bg-black/80 p-5">
              <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-orange-300">
                {tr("examplePolicy")}
              </div>
              <pre tabIndex={0} className="mt-4 overflow-x-auto rounded-lg border border-white/10 bg-black/90 p-4 text-xs leading-relaxed text-neutral-300">
                {JSON.stringify(spec.example_policy, null, 2)}
              </pre>
            </div>
          </div>
        </section>

        <section className="px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionHeader
              eyebrow={tr("packagePlan")}
              title={tr("smallSDKSurfaceFirstProductionClaimsLater")}
              body={tr("thePackagePlanIsADeveloperTargetNot")}
            />
            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {spec.package_plan.map((pkg) => (
                <div key={pkg} className="rounded-lg border border-white/10 bg-black/75 p-5">
                  <div className="font-mono text-sm text-orange-200">{pkg}</div>
                </div>
              ))}
            </div>

            <div className="mt-8 rounded-lg border border-white/10 bg-black/80 p-6">
              <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-orange-300">
                    {tr("localPackageSkeleton")}
                  </div>
                  <h2 className="mt-3 text-2xl font-bold text-white">
                    {spec.developer_package_skeleton.package_name}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-400">
                    {tr("skeleton.boundary")}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <MiniBadge label={tr("skeleton.status")} />
                    <MiniBadge label={tr("versionNumber", { version: spec.developer_package_skeleton.version })} />
                    <MiniBadge label={tr("npmFalse")} />
                    <MiniBadge label={tr("privateTrue")} />
                  </div>
                </div>
                <div className="rounded-lg border border-white/10 bg-black/90 p-4">
                  <CodeLine label={tr("repo")} value={spec.developer_package_skeleton.repo} />
                  <CodeLine label={tr("path")} value={spec.developer_package_skeleton.path} />
                  <CodeLine label={tr("command")} value={spec.developer_package_skeleton.command} />
                  <CodeLine
                    label={tr("hooks")}
                    value={spec.developer_package_skeleton.exports.join(", ")}
                  />
                </div>
              </div>
            </div>

            <div className="mt-8 rounded-lg border border-orange-500/25 bg-orange-500/[0.07] p-6">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] text-orange-300">
                    <ReceiptText className="h-4 w-4" />
                    {tr("nextBuildStep")}
                  </div>
                  <h2 className="mt-3 text-2xl font-bold text-white">
                    {tr("turnTheWalletBoundaryIntoAReferenceFlow")}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                    {tr("theNextImplementationLayerIsASmallErgoConnect")}
                  </p>
                </div>
                <BuildLink
                  href="/build/agent-payments/wallet-agent-runner"
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-orange-500 bg-orange-500 px-5 py-3 font-mono text-sm font-semibold uppercase tracking-wider text-black transition hover:bg-orange-400"
                >
                  {tr("referenceRunner")}
                  <ArrowRight className="h-4 w-4" />
                </BuildLink>
              </div>
            </div>
          </div>
        </section>
      </div>
    </BackgroundWrapper>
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
    <div className="max-w-3xl">
      <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-orange-300/80">
        {eyebrow}
      </div>
      <h2 className="mt-3 text-3xl font-bold leading-tight text-white sm:text-4xl">{title}</h2>
      <p className="mt-4 text-sm leading-relaxed text-neutral-400 sm:text-base">{body}</p>
    </div>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.035] p-3">
      <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{label}</div>
      <div className="mt-1 break-words font-mono text-sm text-neutral-100">{value}</div>
    </div>
  )
}

function MiniBadge({ label }: { label: string }) {
  return (
    <span className="rounded-md border border-white/10 bg-white/[0.035] px-2.5 py-1 font-mono text-[10px] uppercase tracking-widest text-neutral-300">
      {label}
    </span>
  )
}

function LanguagePanel({
  icon: Icon,
  title,
  body,
  tone,
}: {
  icon: LucideIcon
  title: string
  body: string
  tone: "orange" | "red" | "neutral"
}) {
  const toneClass =
    tone === "red"
      ? "border-red-500/25 bg-red-500/[0.05] text-red-100"
      : tone === "orange"
        ? "border-orange-500/25 bg-orange-500/[0.06] text-orange-100"
        : "border-white/10 bg-black/70 text-neutral-300"

  return (
    <div className={`rounded-lg border p-5 ${toneClass}`}>
      <Icon className="h-5 w-5" />
      <h2 className="mt-4 text-lg font-bold text-white">{title}</h2>
      <p className="mt-3 text-sm leading-relaxed">{body}</p>
    </div>
  )
}

function CodeLine({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-2 border-b border-white/10 py-3 last:border-b-0 sm:grid-cols-[120px_minmax(0,1fr)]">
      <div className="font-mono text-[10px] uppercase tracking-widest text-neutral-400">{label}</div>
      <div className="break-all font-mono text-sm text-neutral-200">{value}</div>
    </div>
  )
}

function DemoPanel({
  label,
  value,
  tone,
}: {
  label: string
  value: string
  tone: "allow" | "deny" | "neutral"
}) {
  const className =
    tone === "allow"
      ? "border-emerald-400/20 bg-emerald-400/[0.05]"
      : tone === "deny"
        ? "border-red-400/20 bg-red-500/[0.045]"
        : "border-white/10 bg-black/70"

  return (
    <div className={`rounded-lg border p-4 ${className}`}>
      <div className="font-mono text-[10px] uppercase tracking-widest text-orange-300/80">{label}</div>
      <p className="mt-2 text-sm leading-relaxed text-neutral-300">{value}</p>
    </div>
  )
}

function BuildLink({
  href,
  className,
  children,
}: {
  href: string
  className: string
  children: ReactNode
}) {
  if (href.startsWith("http")) {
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
