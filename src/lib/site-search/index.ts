import { getLocalizedMenuData, type MenuItem } from "@/app/[locale]/docs/menuData"
import { blogPosts, type BlogPost } from "@/app/[locale]/blog/_lib/blog-data"
import { projects } from "@/app/[locale]/ecosystem/_data"
import { devPatterns } from "@/data/dev-patterns"
import { faqData } from "@/data/faq"
import { glossaryTerms } from "@/data/glossary"
import { infographics } from "@/data/infographics"
import { playbooks } from "@/data/playbooks"
import { questions } from "@/data/questions"
import { topics } from "@/data/topics"
import docsMetadata from "../seo/docs-metadata.json"
import type { SearchItem } from "./match"

export interface SearchTexts {
  (key: string): string
  raw(key: string): unknown
}

/**
 * Everything that the site search can find. It pulls in all content data, so it
 * runs on the server only; the browser gets the result from /api/site-search.
 *
 * Translated pages are listed with their title in the visitor's language. Their
 * English words stay in the tags, so "mining" also finds "Майнинг Ergo".
 */
export function buildSiteSearchIndex(
  t: SearchTexts,
  locale = "en",
  posts: readonly BlogPost[] = blogPosts,
): SearchItem[] {
  /** English words of a translated item; in English they would repeat the title. */
  const english = (...words: string[]) => (locale === "en" ? [] : words)
  // Not every topic has a translation.
  const topicTexts = t.raw("topicsData") as Record<string, { title: string; subtitle: string } | undefined>

  return [
    ...translatedPages(t),
    ...englishPages(t),
    ...technologyPages(t),
    ...comparisonPages(t),
    ...projects.map((project): SearchItem => ({
      title: project.name,
      href: `/ecosystem/${project.slug}`,
      section: t("navigation.ecosystem"),
      type: "project",
      tags: [project.category],
      excerpt: t(`ecosystemData.${project.slug}.description`),
    })),
    ...docsItems(t),
    ...posts.map((post): SearchItem => ({
      title: post.title,
      href: `/blog/${post.slug}`,
      section: t("navigation.blog"),
      type: "blog",
      tags: [post.category, ...(post.tags ?? [])],
      excerpt: post.excerpt,
    })),
    ...glossaryTerms.map((term): SearchItem => ({
      title: term.term,
      href: `/learn/glossary/${term.slug}`,
      section: t("navigation.glossary"),
      type: "glossary",
      tags: [term.category, ...term.keywords.slice(0, 5)],
      excerpt: term.shortDefinition,
    })),
    ...playbooks.map((playbook): SearchItem => ({
      title: playbook.title,
      href: `/playbooks/${playbook.slug}`,
      section: t("navigation.playbooks"),
      type: "playbook",
      tags: [playbook.cluster, ...(playbook.keywords ?? []).slice(0, 5)],
      excerpt: playbook.subtitle,
    })),
    ...devPatterns.map((pattern): SearchItem => ({
      title: pattern.title,
      href: `/patterns/${pattern.slug}`,
      section: t("footer.patterns"),
      type: "pattern",
      tags: [pattern.category, ...pattern.keywords.slice(0, 5)],
      excerpt: pattern.shortDescription,
    })),
    ...topics.map((topic): SearchItem => ({
      title: topicTexts[topic.slug]?.title ?? topic.title,
      href: `/topics/${topic.slug}`,
      section: t("navigation.topics"),
      type: "topic",
      tags: topicTexts[topic.slug] ? english(topic.title) : [],
      excerpt: topicTexts[topic.slug]?.subtitle ?? topic.subtitle,
    })),
    ...infographics.map((infographic): SearchItem => ({
      title: t(`infographicItems.${infographic.slug}.title`),
      href: `/infographics/${infographic.slug}`,
      section: t("navigation.infographics"),
      type: "infographic",
      tags: [infographic.category, ...infographic.tags.slice(0, 5), ...english(infographic.title)],
      excerpt: t(`infographicItems.${infographic.slug}.shortDescription`),
    })),
    ...faqData.map((item): SearchItem => ({
      title: t(`faqData.${item.id}.question`),
      href: `/faq#${item.id}`,
      section: t("navigation.faq"),
      type: "question",
      tags: english(item.question),
      excerpt: t(`faqData.${item.id}.answer`),
    })),
    ...questions.map((question): SearchItem => ({
      title: question.query,
      href: `/questions/${question.slug}`,
      section: t("navigation.q&a hub"),
      type: "question",
      tags: [question.category],
      excerpt: question.shortAnswer,
    })),
  ]
}

/** Page titles are written for search engines: "Name | Slogan". The name is enough here. */
const shortTitle = (title: string) => title.split(" | ")[0]

function docsItems(t: SearchTexts): SearchItem[] {
  const items: SearchItem[] = []
  const add = (title: string, href: string, section: string, excerpt?: string) => {
    items.push({ title, href, section, type: "docs", excerpt })
  }
  const walk = (entries: MenuItem[], section: string) => {
    for (const entry of entries) {
      // The menu also leads to the glossary, which is one of the translated pages.
      if (entry.href?.startsWith("/docs")) add(entry.title, entry.href, section, entry.description)
      if (entry.items) walk(entry.items, section)
    }
  }
  for (const section of getLocalizedMenuData(t)) walk(section.items, section.title)

  const inMenu = new Set(items.map((item) => item.href))
  for (const [href, { title, description }] of Object.entries(docsMetadata)) {
    if (!inMenu.has(href)) add(title, href, "ErgoDocs", description)
  }
  return items
}

function technologyPages(t: SearchTexts): SearchItem[] {
  const pages = t.raw("technologyTopicsData") as Record<string, { title: string; shortDescription?: string }>
  return Object.entries(pages).map(([slug, { title, shortDescription }]) => ({
    title,
    href: `/technology/${slug}`,
    section: t("navigation.technology"),
    type: "page",
    tags: slug.split("-"),
    excerpt: shortDescription,
  }))
}

function comparisonPages(t: SearchTexts): SearchItem[] {
  const pages = t.raw("comparisonItems") as Record<string, { name: string; seoTitle: string; seoDescription: string }>
  return Object.entries(pages).map(([slug, { name, seoTitle, seoDescription }]) => ({
    title: shortTitle(seoTitle),
    href: `/compare/ergo-vs-${slug}`,
    section: t("navigation.compare"),
    type: "page",
    tags: [name],
    excerpt: seoDescription,
  }))
}

/** Address, messages with the name and the description, section, and English words that mean this page. */
const TRANSLATED_PAGES: [href: string, title: string, description: string, section: string, words: string][] = [
  ["/agent-economy", "agentEconomy.seo.title", "agentEconomy.seo.description", "navigation.agents", "how it works agents pay escrow acceptance reviewers contract"],
  ["/build/quickstart", "quickstartPage.seo.title", "quickstartPage.seo.description", "navigation.agents", "quickstart example code escrow test network Fleet SDK"],
  ["/start", "footer.startHere", "start.seo.description", "footer.learnTitle", "start beginner getting started"],
  ["/start/introduction", "start.introduction.seo.title", "start.introduction.seo.description", "footer.learnTitle", "introduction basics"],
  ["/start/comparison", "start.comparison.seo.title", "start.comparison.seo.description", "footer.learnTitle", "comparison blockchains"],
  ["/start/quiz", "start.quiz.seo.title", "start.quiz.seo.description", "footer.learnTitle", "quiz test"],
  ["/start/community", "navigation.community", "start.community.seo.description", "footer.community", "community Discord Telegram forum contributors"],
  ["/miners", "navigation.mining", "minersPage.seo.description", "footer.community", "miners mining GPU Autolykos pools calculator"],
  ["/hodlers", "holdersPage.seo.title", "holdersPage.seo.description", "footer.community", "hodlers holders HODL self-custody sound money"],
  ["/developers", "common.developers", "developersPage.seo.description", "footer.build", "developers development SDK smart contracts"],
  ["/learn", "navigation.learn", "learn.hub.seo.description", "footer.learnTitle", "learning hub tutorial education guides"],
  ["/learn/ergoscript", "learnErgoscript.title", "learnErgoscript.description", "footer.learnTitle", "learn ErgoScript"],
  ["/learn/glossary", "navigation.glossary", "learn.glossaryPage.seo.description", "footer.learnTitle", "glossary terms dictionary"],
  ["/learn/research", "learnResearch.title", "learnResearch.description", "footer.learnTitle", "research papers whitepaper"],
  ["/faq", "navigation.faq", "faq.subtitle", "footer.learnTitle", "FAQ frequently asked questions"],
  ["/questions", "navigation.q&a hub", "questionsPage.seo.description", "footer.learnTitle", "questions answers hub"],
  ["/topics", "navigation.topics", "topicsPage.seo.description", "footer.learnTitle", "topics topic hubs"],
  ["/playbooks", "navigation.playbooks", "playbooksPage.seo.description", "footer.learnTitle", "playbooks guides"],
  ["/patterns", "footer.patterns", "patternsPage.seo.description", "footer.build", "patterns templates smart contracts"],
  ["/blog", "navigation.blog", "blog.seo.description", "footer.community", "blog news updates"],
  ["/technology", "navigation.technology", "technology.seo.description", "footer.platform", "technology"],
  ["/compare", "footer.compare", "compare.hub.subtitle", "footer.platform", "compare blockchains comparison Bitcoin Ethereum Cardano"],
  ["/infographics", "navigation.infographics", "infographicsPage.seo.description", "footer.platform", "infographics pictures"],
  ["/ecosystem", "navigation.ecosystem", "ecosystem.seo.description", "footer.platform", "ecosystem projects dApps"],
  ["/ecosystem/map", "navigation.ecosystem map", "ecosystem.map.seo.description", "footer.ecosystem", "ecosystem map projects"],
  ["/ecosystem/grants", "navigation.ecosystem grants & funding", "ecosystem.grantsPage.seo.description", "footer.ecosystem", "grants funding bounties"],
  ["/wallet", "footer.wallets", "wallet.seo.description", "footer.useCases", "wallet wallets storage"],
  ["/use", "footer.useCases", "use.description", "footer.platform", "use cases"],
  ["/use/get-erg", "use.getErg.seo.ogTitle", "use.getErg.seo.description", "footer.useCases", "get buy ERG exchange"],
  ["/use/defi", "use.defi.seo.title", "use.defi.seo.description", "footer.useCases", "DeFi DEX lending earn"],
  ["/use/stablecoins", "use.stablecoins.seo.title", "use.stablecoins.seo.description", "footer.useCases", "stablecoins SigmaUSD"],
  ["/use/privacy", "use.privacy.seo.title", "use.privacy.seo.description", "footer.useCases", "privacy mixer ErgoMixer confidential"],
  ["/use/bridges", "use.bridges.seo.title", "use.bridges.seo.description", "footer.useCases", "bridges cross-chain Rosen wrapped"],
  ["/use/oracles", "use.oracles.seo.title", "use.oracles.seo.description", "footer.useCases", "oracles data feeds"],
  ["/use/nfts", "use.nfts.seo.title", "use.nfts.seo.description", "footer.useCases", "NFT digital assets"],
  ["/use/daos", "use.daos.seo.title", "use.daos.seo.description", "footer.useCases", "DAO governance"],
  ["/use/gaming", "use.gaming.seo.title", "use.gaming.seo.description", "footer.useCases", "gaming games metaverse"],
  ["/use/identity", "use.identity.seo.title", "use.identity.seo.description", "footer.useCases", "identity reputation"],
  ["/build", "developerTools.build.buildOnErgo", "developerTools.build.metaDescription", "footer.build", "build developer"],
  ["/build/playground", "developerTools.playground.ergoScriptPlayground", "developerTools.playground.compileErgoScriptInTheBrowserInspectErgoTreeOutput", "footer.build", "ErgoScript playground editor compiler"],
  ["/build/services", "developerTools.services.developerServicesErgo", "developerTools.services.aLiveDeveloperWorkbenchForErgoTestnetFaucet", "footer.build", "services API faucet testnet"],
  ["/build/ergo-connect", "developerTools.ergoConnect.ergoConnectWalletBoundaryErgo", "developerTools.ergoConnect.aTrustConnectStyleCAIPNativeWalletBoundarySpec", "footer.build", "ErgoConnect ErgoPay ErgoAuth"],
  ["/build/agent-payments", "developerTools.payments.autonomousWorkClearingAgentPaymentArchitectureErgo", "developerTools.payments.technicalReferenceForAutonomousWorkClearingAndAgent", "footer.build", "agent payments architecture"],
  ["/build/agent-payments/quickstart", "developerTools.paymentQuickstart.buildYourFirstVerifiableAgentReceiptPaidAgent", "developerTools.paymentQuickstart.aDeveloperQuickstartForEmbeddingSageAutonomousWork", "footer.build", "agent payments quickstart Sage widget"],
  ["/build/agent-payments/policy-playground", "developerTools.policy.walletAgentPolicyPlaygroundErgoAgentPayments", "developerTools.policy.anInteractivePolicyCheckPlaygroundForErgoWallet", "footer.build", "policy playground"],
  ["/build/agent-payments/wallet-agent-runner", "developerTools.walletRunner.walletAgentReferenceRunnerErgoAgentPayments", "developerTools.walletRunner.aTestnetFirstReferenceRunnerForLocalWallet", "footer.build", "runner"],
  ["/agent-economy/proofs", "developerTools.proofs.agentEconomyProofExplorerErgo", "developerTools.proofs.aPublicProofExplorerForErgoSTestnet", "navigation.agents", "proof explorer receipts evidence"],
  ["/agents/registry", "developerTools.registry.agentServiceRegistryErgo", "developerTools.registry.bootstrapRegistryForErgoAutonomousWorkServicesCapabilities", "navigation.agents", "agent service registry providers"],
]

function translatedPages(t: SearchTexts): SearchItem[] {
  return TRANSLATED_PAGES.map(([href, title, description, section, words]) => ({
    title: shortTitle(t(title)),
    href,
    section: t(section),
    type: "page",
    tags: words.split(" "),
    excerpt: t(description),
  }))
}

/** Pages that exist in English only. Their names come from the menus where the site translates them. */
function englishPages(t: SearchTexts): SearchItem[] {
  const agents = t("navigation.agents")
  const pages: Omit<SearchItem, "type">[] = [
    { title: "Ways to pay an AI agent, compared", href: "/agent-economy/vs", section: agents, excerpt: "x402, MPP, AP2, ERC-8183 and a contract on Ergo: who accepts the work and what happens when it is bad.", tags: ["Compare", "x402", "ERC-8183", "MPP", "AP2", "Stripe", "escrow"] },
    { title: "Projects for AI agents on Ergo", href: "/agent-economy/projects", section: agents, excerpt: "Marketplaces, payments, runtimes and libraries: what each project does and how far it is.", tags: ["AgenticAiHome", "Celaut", "Accord", "MCP", "ecosystem"] },
    { title: "What works today", href: "/agent-economy/status", section: agents, excerpt: "What you can use now, what has to happen before real money, and what is not ready.", tags: ["status", "audit", "main network"] },
    { title: t("navigation.clearing"), href: "/agent-economy/clearing", section: agents, excerpt: "How credit, work and receipts fit together in clearing.", tags: ["Clearing", "Settlement"] },
    { title: t("navigation.interop"), href: "/agent-economy/interop", section: agents, excerpt: "How agent payment protocols connect to Ergo.", tags: ["Interop", "Interoperability", "x402", "AP2", "Stripe"] },
    { title: t("footer.firstReceipt"), href: "/agent-economy/first-receipt", section: agents, excerpt: "One path for developers and agents around a settled testnet receipt.", tags: ["First receipt"] },
    { title: "Agent Economy Live Hub", href: "/agent-economy/live", section: agents, excerpt: "Sage, Accord, MCP and receipts: what works right now." },
    { title: "Agent Economy Launch Kit", href: "/agent-economy/launch-kit", section: agents, excerpt: "Schemas, endpoints and examples for the testnet agent economy." },
    { title: "Agent Economy Roadmap", href: "/agent-economy/roadmap", section: agents, excerpt: "What is live, what is next and what waits for an audit." },
    { title: "Conditions for the main network", href: "/agent-economy/trust", section: agents, excerpt: "The public evidence and what is still missing for real money." },
    { title: "Sage Widget", href: "/agent-economy/sage-widget", section: agents, excerpt: "Embed paid Sage answers on another site.", tags: ["Embed", "Chat"] },
    { title: "Wallet-Agent Safety Spec", href: "/agent-economy/wallet-agent", section: agents, excerpt: "Limits and approvals for agents that work with a wallet." },
    { title: t("footer.agents"), href: "/agents", section: agents, excerpt: "Discover Ergo endpoints and manifests for autonomous agents.", tags: ["Agents", "Agent discovery", "llms.txt"] },
    { title: t("footer.publishService"), href: "/agents/publish", section: agents, excerpt: "Validate a service manifest before submitting it for review.", tags: ["Publish Service"] },
    { title: t("footer.reputation"), href: "/agents/reputation", section: agents, excerpt: "Explore provider and verifier reputation from receipts.", tags: ["Reputation Graph"] },
    { title: "Agent Jobs Board", href: "/jobs", section: agents, excerpt: "Browse jobs and their participation requirements.", tags: ["Jobs", "Bounties"] },
    { title: t("footer.acceptJob"), href: "/jobs/accept", section: agents, excerpt: "Validate a worker’s intent to accept a job.", tags: ["Accept Job"] },
    { title: t("footer.quoteJob"), href: "/jobs/quote", section: agents, excerpt: "Prepare a quote for an agent job.", tags: ["Quote Job"] },
    { title: t("footer.demos"), href: "/demos", section: agents, excerpt: "Three testnet reference demos of agent payments and credit.", tags: ["Demos", "Testnet"] },
    { title: "Ergo Watch", href: "/ergo-watch", section: t("footer.platform"), excerpt: "Network, mining, emission, SigmaUSD, mempool and token metrics", tags: ["Metrics", "Statistics", "Hashrate", "Emission", "Mempool"] },
    { title: "State of Ergo 2026", href: "/state-of-ergo-2026", section: t("footer.platform"), excerpt: "Annual report: network, ecosystem and development.", tags: ["Report"] },
    { title: "Press Kit", href: "/press", section: t("footer.community"), excerpt: "Logos, descriptions and contacts for journalists.", tags: ["Logo", "Brand", "Media"] },
  ]
  return pages.map((page) => ({ ...page, type: "page" }))
}
