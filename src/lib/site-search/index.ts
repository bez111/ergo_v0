import { getLocalizedMenuData, menuData, type MenuItem } from "@/app/[locale]/docs/menuData"
import { blogPosts, type BlogPost } from "@/app/[locale]/blog/_lib/blog-data"
import { devPatterns } from "@/data/dev-patterns"
import { glossaryTerms } from "@/data/glossary"
import { infographics } from "@/data/infographics"
import { playbooks } from "@/data/playbooks"
import { questions } from "@/data/questions"
import { topics } from "@/data/topics"
import docsMetadata from "../seo/docs-metadata.json"
import type { SearchItem } from "./match"

type Translate = (key: string) => string

/**
 * Everything that the site search can find. It pulls in all content data, so it
 * runs on the server only; the browser gets the result from /api/site-search.
 */
export function buildSiteSearchIndex(
  t?: Translate,
  locale = "en",
  posts: readonly BlogPost[] = blogPosts,
): SearchItem[] {
  return [
    ...pageItems(t),
    ...docsItems(t, locale),
    ...posts.map((post): SearchItem => ({
      title: post.title,
      href: `/blog/${post.slug}`,
      section: "Blog",
      type: "blog",
      tags: [post.category, ...(post.tags ?? [])],
      excerpt: post.excerpt,
    })),
    ...glossaryTerms.map((term): SearchItem => ({
      title: term.term,
      href: `/learn/glossary/${term.slug}`,
      section: "Glossary",
      type: "glossary",
      tags: [term.category, ...term.keywords.slice(0, 5)],
      excerpt: term.shortDefinition,
    })),
    ...playbooks.map((playbook): SearchItem => ({
      title: playbook.title,
      href: `/playbooks/${playbook.slug}`,
      section: "Playbooks",
      type: "playbook",
      tags: [playbook.cluster, ...(playbook.keywords ?? []).slice(0, 5)],
      excerpt: playbook.subtitle,
    })),
    ...devPatterns.map((pattern): SearchItem => ({
      title: pattern.title,
      href: `/patterns/${pattern.slug}`,
      section: "Dev Patterns",
      type: "pattern",
      tags: [pattern.category, ...pattern.keywords.slice(0, 5)],
      excerpt: pattern.shortDescription,
    })),
    ...topics.map((topic): SearchItem => ({
      title: topic.title,
      href: `/topics/${topic.slug}`,
      section: "Topics",
      type: "topic",
      tags: topic.keyDifferentiators.slice(0, 3),
      excerpt: topic.subtitle,
    })),
    ...infographics.map((infographic): SearchItem => ({
      title: infographic.title,
      href: `/infographics/${infographic.slug}`,
      section: "Infographics",
      type: "infographic",
      tags: [infographic.category, ...infographic.tags.slice(0, 5)],
      excerpt: infographic.seoDescription,
    })),
    ...questions.map((question): SearchItem => ({
      title: question.query,
      href: `/questions/${question.slug}`,
      section: "Q&A",
      type: "question",
      tags: [question.category],
      excerpt: question.shortAnswer,
    })),
  ]
}

function docsItems(t: Translate | undefined, locale: string): SearchItem[] {
  const items: SearchItem[] = []
  const add = (title: string, href: string, section: string, excerpt?: string) => {
    const wallet = locale === "ru" && href.includes("wallet")
    items.push({ title, href, section, type: "docs", excerpt, ...(wallet ? { tags: ["кошелёк", "кошельки", "кошелька"] } : {}) })
  }
  const walk = (entries: MenuItem[], section: string) => {
    for (const entry of entries) {
      if (entry.href) add(entry.title, entry.href, section, entry.description)
      if (entry.items) walk(entry.items, section)
    }
  }
  for (const section of t ? getLocalizedMenuData(t) : menuData) walk(section.items, section.title)

  const inMenu = new Set(items.map((item) => item.href))
  for (const [href, { title, description }] of Object.entries(docsMetadata)) {
    if (!inMenu.has(href)) add(title, href, "ErgoDocs", description)
  }
  return items
}

function pageItems(t: Translate | undefined): SearchItem[] {
  const pages: Omit<SearchItem, "type">[] = [
    { title: "For Miners", href: "/miners", section: "Personas", excerpt: "GPU mining guides, profitability calculator, pools, and software", tags: ["Mining", "GPU", "Autolykos", "Pools"] },
    { title: "For Hodlers", href: "/hodlers", section: "Personas", excerpt: "Self-custody, privacy, wallets, ERG access and financial sovereignty", tags: ["Freedom seekers", "Self-custody", "Privacy", "Wallets", "HODL"] },
    { title: "For Developers", href: "/developers", section: "Personas", excerpt: "ErgoScript, Sigma protocols, SDKs, contract patterns and privacy-preserving dApps", tags: ["Development", "ErgoScript", "SDK", "Smart Contracts", "Cypherpunks"] },
    { title: "Agent Builders", href: "/agent-economy", section: "Personas", excerpt: "Accord, receipts, programmable credit, demos and agent-economy metrics", tags: ["Agent Economy", "Accord", "x402", "MCP"] },
    { title: "Community", href: "/start/community", section: "Personas", excerpt: "Join Ergo community channels, explore projects and read the manifesto", tags: ["Community", "No Premine", "Fair Launch", "Contributors"] },
    { title: "Use Cases", href: "/use", section: "Platform", excerpt: "Practical guides for wallets, DeFi, mining, bridges, and more", tags: ["DeFi", "Wallets", "Bridges", "Stablecoins"] },
    { title: "Technology", href: "/technology", section: "Platform", excerpt: "Ergo's technical foundations: eUTXO, ErgoScript, NIPoPoWs", tags: ["eUTXO", "ErgoScript", "NIPoPoWs", "Technology"] },
    { title: "Ecosystem", href: "/ecosystem", section: "Platform", excerpt: "Explore Ergo ecosystem: dApps, tools, and community projects", tags: ["Ecosystem", "dApps", "Projects", "Community"] },
    { title: "Ergo Watch", href: "/ergo-watch", section: "Platform", excerpt: "Live network, mining, emission, SigmaUSD, mempool, token and prototype agent-economy metrics", tags: ["Metrics", "Mining", "SigmaUSD", "Mempool", "Agent Economy"] },
    { title: "Compare Blockchains", href: "/compare", section: "Platform", excerpt: "Compare Ergo with Bitcoin, Ethereum, Cardano, and other L1s", tags: ["Comparison", "Bitcoin", "Ethereum", "Cardano"] },
    { title: "Learning Hub", href: "/learn", section: "Learn", excerpt: "Your starting point for mastering Ergo: guides, glossary, Q&A", tags: ["Learn", "Education", "Guides", "Tutorial"] },
    { title: "Introduction to Ergo", href: "/start/introduction", section: "Start", excerpt: "Learn the basics of Ergo blockchain and its unique features", tags: ["Introduction", "Basics", "Getting Started"] },
    { title: "Blockchain Comparison", href: "/start/comparison", section: "Start", excerpt: "How Ergo compares to other blockchain platforms", tags: ["Comparison", "Analysis", "Blockchains"] },
    { title: "Wallets", href: "/wallet", section: "Use", excerpt: "Choose and set up an Ergo wallet: Nautilus, Yoroi, and more", tags: ["Wallets", "Nautilus", "Yoroi", "Storage"] },
    { title: t?.("navigation.earn with defi") ?? "Earn with DeFi", href: "/use/defi", section: "Use", excerpt: "Explore exchanges, lending and stablecoins on Ergo.", tags: ["Earn with DeFi", "DeFi on Ergo", "DEX", "Lending", "Децентрализованные финансы", "Заработок в DeFi"] },
    { title: "Privacy Tools", href: "/use/privacy", section: "Use", excerpt: "Privacy features: ErgoMixer, Sigma protocols, confidential transactions", tags: ["Privacy", "ErgoMixer", "Sigma", "Confidential"] },
    { title: "Bridges", href: "/use/bridges", section: "Use", excerpt: "Cross-chain bridges: Rosen Bridge, wrapped assets", tags: ["Bridges", "Cross-chain", "Rosen", "Wrapped"] },
    { title: "Agents", href: "/agents", section: "Agent Economy", excerpt: "Discover Ergo endpoints and manifests for autonomous agents.", tags: ["Agents", "Agent discovery", "Каталог агентов", "Автономные агенты"] },
    { title: t?.("navigation.clearing") ?? "Clearing", href: "/agent-economy/clearing", section: "Agent Economy", excerpt: "How credit, work and receipts fit together in clearing.", tags: ["Clearing", "Settlement", "Клиринг", "Расчёты агентов"] },
    { title: t?.("navigation.interop") ?? "Interop", href: "/agent-economy/interop", section: "Agent Economy", excerpt: "How agent payment protocols connect to Ergo.", tags: ["Interop", "Interoperability", "Совместимость", "Совместимость протоколов"] },
    { title: t?.("navigation.ecosystem map") ?? "Ecosystem Map", href: "/ecosystem/map", section: "Ecosystem", excerpt: "Browse the ecosystem map of Ergo projects.", tags: ["Ecosystem Map", "Project map", "Карта экосистемы", "Карта проектов"] },
    { title: t?.("navigation.ecosystem grants & funding") ?? "Ecosystem Grants & Funding", href: "/ecosystem/grants", section: "Ecosystem", excerpt: "Find grants, bounties and funding for ecosystem builders.", tags: ["Ecosystem Grants & Funding", "Grants", "Funding", "Гранты", "Финансирование"] },
    { title: t?.("navigation.topics") ?? "Topics", href: "/topics", section: "Learn", excerpt: "Browse Ergo guides and resources by topic.", tags: ["Topics", "Topic hubs", "Темы", "Темы Ergo"] },
    { title: t?.("navigation.q&a hub") ?? "Q&A Hub", href: "/questions", section: "Learn", excerpt: "Questions and answers about using and building on Ergo.", tags: ["Q&A Hub", "Questions", "Вопросы и ответы", "Вопросы"] },
    { title: t?.("navigation.faq") ?? "FAQ", href: "/faq", section: "Learn", excerpt: "Frequently asked questions about the Ergo blockchain.", tags: ["FAQ", "Frequently asked questions", "ЧаВо", "Частые вопросы"] },
    { title: "Agent Jobs Board", href: "/jobs", section: "Agent Economy", excerpt: "Browse jobs and their participation requirements.", tags: ["Jobs", "Jobs board", "Задания", "Задания для агентов"] },
    { title: "Accept Job", href: "/jobs/accept", section: "Agent Economy", excerpt: "Validate a worker’s intent to accept a job.", tags: ["Accept Job", "Accept a job", "Принять задание", "Отклик на задание"] },
    { title: "Quote Job", href: "/jobs/quote", section: "Agent Economy", excerpt: "Prepare a quote for an agent job.", tags: ["Quote Job", "Quote a job", "Оценить задание", "Предложить цену"] },
    { title: "Publish Service", href: "/agents/publish", section: "Agent Economy", excerpt: "Validate a service manifest before submitting it for review.", tags: ["Publish Service", "Publish a service", "Опубликовать сервис", "Публикация сервиса"] },
    { title: "Reputation Graph", href: "/agents/reputation", section: "Agent Economy", excerpt: "Explore provider and verifier reputation from receipts.", tags: ["Reputation Graph", "Agent reputation", "Граф репутации", "Репутация агентов"] },
    { title: "Stablecoins", href: "/use/stablecoins", section: "Use", excerpt: "Stablecoins on Ergo: SigmaUSD, algorithmic stability", tags: ["Stablecoins", "SigmaUSD", "Algorithmic", "Stability"] },
  ]
  return pages.map((page) => ({ ...page, type: "page" }))
}
