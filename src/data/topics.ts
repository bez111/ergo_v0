// Topic Hubs - Semantic Clusters for Topical Authority
// Each topic is a pillar page that aggregates all related content

export interface TopicResource {
  type: 'doc' | 'blog' | 'playbook' | 'infographic' | 'glossary' | 'question' | 'compare' | 'technology';
  title: string;
  url: string;
  description?: string;
  badge?: string;
  priority?: number; // 1 = featured, 2 = important, 3 = supplementary
}

export interface TopicTerm {
  term: string;
  /** Glossary entry; left out when the glossary has none. */
  slug?: string;
  shortDefinition: string;
}

export interface TopicQuestion {
  question: string;
  href: string;
}

export interface TopicSection {
  id: string;
  title: string;
  description: string;
}

export interface TopicHub {
  slug: string;
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  keywords: string[];
  
  // Rich intro content (800-1500 words equivalent)
  heroStatement: string; // Bold opening statement
  introduction: string; // Main intro paragraph
  whatMakesUnique: string; // What makes Ergo's approach unique
  keyDifferentiators: string[]; // 3-5 bullet points
  
  // Content sections
  sections: TopicSection[];
  
  // Featured resources (manually curated, high priority)
  startHere: TopicResource[]; // 2-3 overview materials
  buildWithIt: TopicResource[]; // Dev docs, patterns, guides
  philosophy: TopicResource[]; // Philosophy, narrative, cypherpunk angle
  visuals: TopicResource[]; // Infographics, posters
  
  // Auto-aggregated by tags
  relatedTags: string[]; // Tags to match from other content
  
  // Inline glossary terms (DefinedTermSet)
  keyTerms: TopicTerm[];
  
  // Related Q&A
  relatedQuestions: TopicQuestion[];
  
  // Related topics for cross-linking
  relatedTopics: string[];
  
  // Metadata
  icon: string; // Lucide icon name
  color: string; // Theme color
  publishDate: string;
  updatedDate?: string;
}

export const topics: TopicHub[] = [
  // ==================== DEFI ====================
  {
    slug: "ergo-defi",
    title: "DeFi on Ergo",
    subtitle: "Decentralized Finance With Strong MEV-Resistance and Open Access",
    seoTitle: "Ergo DeFi — MEV-Resistant DEX & Stablecoins",
    seoDescription: "Explore Ergo's eUTXO DeFi: DEX patterns, stablecoins, oracles and lending with strong MEV-resistance, predictable fees, and open access.",
    keywords: ["Ergo DeFi", "eUTXO DeFi", "MEV resistant DEX", "SigmaUSD", "Spectrum Finance", "Oracle Pools", "decentralized finance"],
    
    heroStatement: "DeFi designed for users, not extractors.",
    
    introduction: "Ergo's approach to DeFi is fundamentally different from account-based chains like Ethereum. Built on the eUTXO model, Ergo reduces several common DeFi failure modes: boxes make state explicit, transaction effects are easier to reason about before signing, and common account-model MEV patterns such as sandwiching are harder to execute. Transaction fees are typically predictable before submission, but dApp design, oracle design and mempool behavior still matter. This is not a magic shield; it is a structural advantage for building fairer DeFi.",
    
    whatMakesUnique: "While account-model DeFi often exposes users to global-state ordering games, Ergo's eUTXO model creates a more analyzable environment. Transactions reference specific boxes (UTXOs), which reduces the surface for common reordering attacks. Oracle Pools provide decentralized price feeds without a single publisher. And because Ergo is PoW with fair launch, there is no VC allocation or validator-governance layer controlling the base protocol.",
    
    keyDifferentiators: [
      "MEV-aware by design: eUTXO reduces common front-running and sandwich patterns, but dApp and mempool design still matter",
      "Predictable fees: users can see the fee before signing; typical simple transactions remain low-cost",
      "Deterministic execution: transactions either fully succeed or fully fail",
      "Decentralized oracles: Oracle Pools reduce reliance on a single data publisher",
      "Fair launch: no VC allocation, no insider advantages"
    ],
    
    sections: [
      { id: "overview", title: "Understanding Ergo DeFi", description: "Core concepts and how it differs from EVM DeFi" },
      { id: "ecosystem", title: "DeFi Ecosystem", description: "DEXs, stablecoins, lending, and more" },
      { id: "build", title: "Build DeFi Apps", description: "Developer resources and patterns" },
      { id: "philosophy", title: "DeFi Philosophy", description: "Why fair DeFi matters" }
    ],
    
    startHere: [
      { type: "infographic", title: "eUTXO Model Explained", url: "/infographics/ergo-eutxo-model-bitcoin-security-smart-contract-flexibility", description: "Visual guide to how eUTXO enables secure DeFi", badge: "Start Here", priority: 1 },
      { type: "blog", title: "eUTXO vs Account Model", url: "/blog/eutxo-vs-accounts", description: "Deep comparison of the two smart contract paradigms", badge: "Essential", priority: 1 },
      { type: "technology", title: "Oracle Pools", url: "/technology/oracle-pools", description: "How Ergo solves the oracle problem", badge: "Core Tech", priority: 1 }
    ],
    
    buildWithIt: [
      { type: "playbook", title: "Build DeFi on Ergo", url: "/playbooks/build-defi-on-ergo", description: "Step-by-step guide to building DeFi apps", badge: "Developer Guide", priority: 1 },
      { type: "technology", title: "ErgoScript", url: "/technology/ergoscript", description: "Learn Ergo's smart contract language", badge: "Language", priority: 1 },
      { type: "glossary", title: "Boxes & Registers", url: "/learn/glossary/boxes", description: "Understanding eUTXO data structures", badge: "Concept", priority: 2 },
      { type: "doc", title: "AppKit Documentation", url: "/docs/developers/tooling/frameworks/appkit", description: "SDK for building Ergo applications", badge: "SDK", priority: 2 }
    ],
    
    philosophy: [
      { type: "infographic", title: "MEV Resistance vs Dark Forest", url: "/infographics/mev-resistance-vs-dark-forest", description: "Why reducing MEV-like extraction matters", badge: "Philosophy", priority: 1 },
      { type: "blog", title: "Ergo Manifesto", url: "/blog/ergo-manifesto", description: "The cypherpunk vision behind Ergo", badge: "Manifesto", priority: 1 },
      { type: "infographic", title: "Money Without Masters", url: "/infographics/money-without-masters-ergo-vs-banks-and-vc-crypto", description: "DeFi as financial liberation", badge: "Vision", priority: 2 }
    ],
    
    visuals: [
      { type: "infographic", title: "Blockchain Matrix", url: "/infographics/blockchain-matrix-where-ergo-actually-fits", description: "Where Ergo fits in the crypto landscape", priority: 1 },
      { type: "infographic", title: "Oracle Pools Explained", url: "/infographics/ergo-oracle-pools-decentralized-reliable-real-world-data", description: "Visual guide to decentralized oracles", priority: 1 },
      { type: "infographic", title: "Smart Contract L1 Tree", url: "/infographics/smart-contract-l1-tree", description: "Comparing smart contract platforms", priority: 2 }
    ],
    
    relatedTags: ["DeFi", "eUTXO", "Oracle Pools", "SigmaUSD", "Spectrum", "DEX", "stablecoin", "lending", "AMM", "liquidity"],
    
    keyTerms: [
      { term: "eUTXO", slug: "eutxo", shortDefinition: "Extended UTXO model that enables smart contracts while maintaining Bitcoin-like security" },
      { term: "MEV Resistance", slug: "mev-resistance", shortDefinition: "Structural reduction of common front-running and sandwich patterns" },
      { term: "Oracle Pools", slug: "oracle-pools", shortDefinition: "Decentralized system for bringing off-chain data to smart contracts" },
      { term: "SigmaUSD", slug: "sigmausd", shortDefinition: "Algorithmic stablecoin backed by ERG reserves" },
      { term: "Babel Fees", slug: "babel-fees", shortDefinition: "Pay transaction fees through supported token-to-ERG fee-conversion paths" },
      { term: "Boxes", slug: "boxes", shortDefinition: "eUTXO containers holding value, tokens, and smart contract data" }
    ],
    
    relatedQuestions: [
      { question: "How to build DeFi on Ergo?", href: "/questions/how-to-build-defi-on-ergo" },
      { question: "Is Ergo better than Ethereum for DeFi?", href: "/questions/ergo-vs-ethereum-for-defi" },
      { question: "What is MEV resistance?", href: "/questions/what-is-mev-resistance" },
      { question: "What is eUTXO?", href: "/questions/what-is-eutxo" }
    ],
    
    relatedTopics: ["ergo-privacy", "ergo-technology"],
    
    icon: "Wallet",
    color: "orange",
    publishDate: "2025-01-01",
    updatedDate: "2025-11-26"
  },

  // ==================== PRIVACY ====================
  {
    slug: "ergo-privacy",
    title: "Privacy on Ergo",
    subtitle: "Programmable Privacy with Sigma Protocols",
    seoTitle: "Ergo Privacy — Sigma Protocols & ErgoMixer",
    seoDescription: "Optional privacy with Sigma Protocols. ErgoMixer for non-custodial mixing, zero-knowledge proofs, selective disclosure. Private but auditable.",
    keywords: ["Ergo privacy", "Sigma Protocols", "zero-knowledge proofs", "ErgoMixer", "private blockchain", "selective disclosure", "ring signatures"],
    
    heroStatement: "Privacy is not about hiding. It's about control.",
    
    introduction: "Ergo takes a unique approach to blockchain privacy: optional, programmable, and provable. Unlike privacy-by-default chains, Ergo's Sigma Protocols let you prove statements about data without revealing the data itself. You can prove age ranges, balance predicates, or group membership while minimizing disclosure. That supports selective-disclosure workflows, though actual legal compliance depends on jurisdiction, implementation, and the surrounding service provider.",
    
    whatMakesUnique: "Most privacy solutions force a binary choice: full transparency or full opacity. Ergo's Sigma Protocols enable selective disclosure - reveal exactly what's needed, nothing more. This isn't just academic cryptography; it's built into ErgoScript as a first-class primitive. Every smart contract can incorporate zero-knowledge proofs. ErgoMixer provides non-interactive, non-custodial mixing. And because privacy is optional, Ergo remains accessible to regulated entities while empowering individuals.",
    
    keyDifferentiators: [
      "Sigma Protocols: native zero-knowledge proofs in every smart contract",
      "Selective disclosure: prove statements without revealing underlying data",
      "ErgoMixer: non-custodial, non-interactive token mixing",
      "Programmable privacy: build custom privacy logic into dApps",
      "Optional by design: transparent when needed, private when required"
    ],
    
    sections: [
      { id: "overview", title: "Understanding Ergo Privacy", description: "How privacy works on Ergo" },
      { id: "sigma", title: "Sigma Protocols", description: "Zero-knowledge proofs explained" },
      { id: "tools", title: "Privacy Tools", description: "ErgoMixer and other privacy applications" },
      { id: "philosophy", title: "Privacy Philosophy", description: "Why privacy matters for freedom" }
    ],
    
    startHere: [
      { type: "technology", title: "Privacy Features", url: "/technology/privacy-features", description: "Overview of Ergo's privacy capabilities", badge: "Start Here", priority: 1 },
      { type: "blog", title: "Sigma Protocols Explained", url: "/blog/sigma-protocols-explained", description: "Deep dive into zero-knowledge proofs", badge: "Essential", priority: 1 },
      { type: "infographic", title: "Ergo Privacy Model", url: "/infographics/ergo-privacy-non-interactive-efficient", description: "Visual guide to privacy on Ergo", badge: "Visual", priority: 1 }
    ],
    
    buildWithIt: [
      { type: "glossary", title: "Sigma Protocols", url: "/learn/glossary/sigma-protocols", description: "Technical definition and use cases", badge: "Concept", priority: 1 },
      { type: "technology", title: "ErgoScript", url: "/technology/ergoscript", description: "Write privacy-preserving smart contracts", badge: "Language", priority: 1 },
      { type: "glossary", title: "ErgoMixer", url: "/learn/glossary/ergomixer", description: "Non-custodial token mixing", badge: "Tool", priority: 2 }
    ],
    
    philosophy: [
      { type: "infographic", title: "Privacy But Auditable", url: "/infographics/privacy-but-auditable-sigma-protocols-vs-mixers-and-privacy-coins", description: "Sigma Protocols vs other privacy approaches", badge: "Comparison", priority: 1 },
      { type: "compare", title: "Ergo vs Monero", url: "/compare/ergo-vs-monero", description: "Different privacy models compared", badge: "Comparison", priority: 1 },
      { type: "playbook", title: "Escape Financial Repression", url: "/playbooks/escape-financial-repression", description: "Privacy for financial freedom", badge: "Guide", priority: 2 }
    ],
    
    visuals: [
      { type: "infographic", title: "Ergo vs Privacy Coins", url: "/infographics/ergo-vs-privacy-coins", description: "Comparing privacy approaches", priority: 1 },
      { type: "infographic", title: "Financial Repression Stack", url: "/infographics/what-we-are-fighting-against-financial-repression-stack", description: "Why privacy matters", priority: 2 }
    ],
    
    relatedTags: ["privacy", "Sigma Protocols", "zero-knowledge", "ErgoMixer", "ring signatures", "stealth addresses", "confidential"],
    
    keyTerms: [
      { term: "Sigma Protocols", slug: "sigma-protocols", shortDefinition: "Zero-knowledge proof systems for proving statements without revealing data" },
      { term: "ErgoMixer", slug: "ergomixer", shortDefinition: "Non-interactive, non-custodial token mixing service" },
      { term: "Zero-Knowledge Proofs", slug: "zero-knowledge-proofs", shortDefinition: "Cryptographic proofs that reveal nothing except the truth of a statement" },
      { term: "Selective Disclosure", shortDefinition: "Revealing only specific data while keeping the rest private" },
      { term: "Ring Signatures", shortDefinition: "Signatures that prove group membership without identifying the signer" }
    ],
    
    relatedQuestions: [
      { question: "Is Ergo better than Monero for privacy?", href: "/questions/is-ergo-better-than-monero-for-privacy" },
      { question: "What are Sigma Protocols?", href: "/questions/what-are-sigma-protocols" },
      { question: "How private is Ergo?", href: "/questions/how-private-is-ergo" }
    ],
    
    relatedTopics: ["ergo-defi", "ergo-philosophy"],
    
    icon: "Shield",
    color: "purple",
    publishDate: "2025-01-01",
    updatedDate: "2025-11-26"
  },

  // ==================== MINING ====================
  {
    slug: "ergo-mining",
    title: "Mining Ergo",
    subtitle: "Fair, Accessible, ASIC-Resistant Proof-of-Work",
    seoTitle: "Ergo Mining — Autolykos GPU Mining Guide",
    seoDescription: "GPU mining with Autolykos. ASIC-resistant, fair rewards, storage rent income. Pool selection, profitability calculator, setup guides.",
    keywords: ["Ergo mining", "Autolykos", "GPU mining", "ASIC resistant", "proof of work", "mining pools", "ERG mining"],
    
    heroStatement: "Mining without masters. Proof-of-Work for everyone.",
    
    introduction: "Ergo's Autolykos algorithm represents a return to Bitcoin's original vision: mining accessible to regular people with consumer hardware. Unlike Bitcoin's ASIC-dominated mining or Ethereum's move to PoS, Ergo maintains GPU-friendly, memory-hard Proof-of-Work. This isn't nostalgia - it's a deliberate design choice for decentralization. When anyone can mine with their gaming PC, no single entity can dominate hashrate. When mining is distributed, censorship resistance is real.",
    
    whatMakesUnique: "Autolykos v2 is memory-hard, requiring significant RAM that makes ASIC development uneconomical. The algorithm was designed by cryptographers, not as an afterthought. Storage rent reclaims fees from dormant UTxOs and adds a protocol-level revenue stream for miners alongside emissions and tx fees — addressing the long-term security-budget concern, though long-term outcomes still depend on adoption, fee markets and miner behavior. And Ergo's fair launch means miners aren't competing against VC-subsidized insiders; everyone started from zero.",
    
    keyDifferentiators: [
      "ASIC-resistant: Autolykos keeps mining accessible to GPU miners",
      "Memory-hard: requires RAM, not just raw compute power",
      "Storage rent: an additional protocol-level miner revenue path after emissions, with long-term outcomes still depending on adoption and fee markets",
      "Fair launch: no pre-mine advantage for anyone",
      "Pool mining: Autolykos v2 enables pool participation"
    ],
    
    sections: [
      { id: "overview", title: "Understanding Ergo Mining", description: "How Autolykos works and why it matters" },
      { id: "setup", title: "Mining Setup", description: "Hardware, software, and pool selection" },
      { id: "economics", title: "Mining Economics", description: "Profitability, rewards, and sustainability" },
      { id: "philosophy", title: "PoW Philosophy", description: "Why Proof-of-Work matters" }
    ],
    
    startHere: [
      { type: "playbook", title: "Start Mining Ergo", url: "/playbooks/start-mining-ergo", description: "Step-by-step mining setup guide", badge: "Start Here", priority: 1 },
      { type: "infographic", title: "Autolykos Explained", url: "/infographics/autolykos-mining-without-masters", description: "Visual guide to Ergo's mining algorithm", badge: "Visual", priority: 1 },
      { type: "technology", title: "Secure PoW", url: "/technology/secure-pow", description: "Technical overview of Autolykos", badge: "Technical", priority: 1 }
    ],
    
    buildWithIt: [
      { type: "doc", title: "Mining Setup Guide", url: "/miners", description: "Detailed configuration instructions", badge: "Guide", priority: 1 },
      { type: "glossary", title: "Autolykos", url: "/learn/glossary/autolykos", description: "Algorithm definition and properties", badge: "Concept", priority: 1 },
      { type: "doc", title: "Pool Selection", url: "/miners#pools", description: "Choosing a mining pool", badge: "Pools", priority: 2 }
    ],
    
    philosophy: [
      { type: "infographic", title: "PoW vs PoS", url: "/infographics/pow-vs-pos-censorship-and-attack-surface", description: "Why Proof-of-Work provides stronger guarantees", badge: "Comparison", priority: 1 },
      { type: "infographic", title: "Three Pillars of Sustainability", url: "/infographics/three-pillars-ergos-sustainability", description: "Long-term mining economics", badge: "Economics", priority: 1 },
      { type: "technology", title: "Storage Rent", url: "/technology/storage-rent", description: "Sustainable miner revenue", badge: "Sustainability", priority: 2 }
    ],
    
    visuals: [
      { type: "infographic", title: "How Security is Maintained", url: "/infographics/how-is-security-maintained-pos-vs-ergo-autolykos", description: "PoS vs Autolykos security comparison", priority: 1 },
      { type: "infographic", title: "Storage Rent vs State Bloat", url: "/infographics/ergo-storage-rent-preventing-blockchain-bloat-rewarding-miners", description: "How storage rent helps miners", priority: 2 }
    ],
    
    relatedTags: ["mining", "Autolykos", "PoW", "Proof-of-Work", "GPU mining", "ASIC resistant", "hashrate", "pools"],
    
    keyTerms: [
      { term: "Autolykos", slug: "autolykos", shortDefinition: "Ergo's memory-hard, ASIC-resistant Proof-of-Work algorithm" },
      { term: "Storage Rent", slug: "storage-rent", shortDefinition: "Fee mechanism providing sustainable miner revenue" },
      { term: "Proof-of-Work", slug: "proof-of-work", shortDefinition: "Consensus mechanism where miners expend energy to secure the network" },
      { term: "Emission Schedule", slug: "emission-schedule", shortDefinition: "The predetermined release of new ERG through mining" },
      { term: "Memory-Hard", slug: "memory-hard-mining", shortDefinition: "Algorithm requiring significant RAM, resistant to ASIC optimization" }
    ],
    
    relatedQuestions: [
      { question: "How to mine Ergo?", href: "/questions/how-to-mine-ergo" },
      { question: "What is Autolykos?", href: "/questions/what-is-autolykos" }
    ],
    
    relatedTopics: ["ergo-sustainability", "ergo-philosophy"],
    
    icon: "Pickaxe",
    color: "amber",
    publishDate: "2025-01-01",
    updatedDate: "2025-11-26"
  },

  // ==================== TECHNOLOGY ====================
  {
    slug: "ergo-technology",
    title: "Ergo Technology",
    subtitle: "Research-Driven Innovation for Real-World Use",
    seoTitle: "Ergo Technology — eUTXO, ErgoScript & NiPoPoWs",
    seoDescription: "Ergo's tech stack explained. eUTXO model, ErgoScript smart contracts, NiPoPoWs light clients, Sigma Protocols. Research-driven innovation.",
    keywords: ["Ergo technology", "eUTXO", "ErgoScript", "NiPoPoWs", "Sigma Protocols", "blockchain innovation", "smart contracts"],
    
    heroStatement: "Technology that solves real problems, not hype cycles.",
    
    introduction: "Ergo's technology stack represents years of academic research translated into practical blockchain innovation. Every major component - eUTXO, ErgoScript, NiPoPoWs, Sigma Protocols - comes from peer-reviewed cryptographic research. This isn't technology for technology's sake; each innovation solves specific problems. eUTXO reduces common MEV patterns and enables parallel processing. NiPoPoWs compress blockchain proofs from gigabytes to kilobytes. Sigma Protocols bring zero-knowledge proofs to smart contracts. The result is a blockchain designed for security, scalability and optional privacy.",
    
    whatMakesUnique: "Most blockchains copy Ethereum's account model or Bitcoin's simple scripts. Ergo charts a different path: extending Bitcoin's UTXO model with rich smart contract capabilities while maintaining its security properties. ErgoScript is a functional language, not imperative like Solidity - this makes contracts easier to verify and harder to exploit. NiPoPoWs enable truly trustless light clients and efficient cross-chain bridges. These aren't incremental improvements; they're architectural advantages.",
    
    keyDifferentiators: [
      "eUTXO: smart contracts with a Bitcoin-style UTXO security model",
      "ErgoScript: functional, verifiable smart contract language",
      "NiPoPoWs: logarithmic proof compression for light clients",
      "Sigma Protocols: native zero-knowledge proofs",
      "Research-driven: peer-reviewed cryptography, not marketing"
    ],
    
    sections: [
      { id: "overview", title: "Technology Overview", description: "The Ergo technology stack" },
      { id: "eutxo", title: "eUTXO Model", description: "Extended UTXO explained" },
      { id: "scripting", title: "Smart Contracts", description: "ErgoScript and contract development" },
      { id: "scaling", title: "Scaling & Light Clients", description: "NiPoPoWs and future scaling" }
    ],
    
    startHere: [
      { type: "technology", title: "eUTXO Model", url: "/technology/eutxo-model", description: "Foundation of Ergo's architecture", badge: "Core", priority: 1 },
      { type: "technology", title: "ErgoScript", url: "/technology/ergoscript", description: "Smart contract language", badge: "Core", priority: 1 },
      { type: "infographic", title: "Ergo Introduction", url: "/infographics/ergo-blockchain-introduction-fundamentals", description: "Visual technology overview", badge: "Visual", priority: 1 }
    ],
    
    buildWithIt: [
      { type: "technology", title: "NiPoPoWs", url: "/technology/nipopows", description: "Light client technology", badge: "Scaling", priority: 1 },
      { type: "technology", title: "Oracle Pools", url: "/technology/oracle-pools", description: "Decentralized data feeds", badge: "Infrastructure", priority: 1 },
      { type: "technology", title: "Native Tokens", url: "/technology/native-tokens", description: "First-class token support", badge: "Tokens", priority: 2 },
      { type: "technology", title: "Storage Rent", url: "/technology/storage-rent", description: "State management", badge: "Sustainability", priority: 2 }
    ],
    
    philosophy: [
      { type: "infographic", title: "Research-Driven Cypherpunk", url: "/infographics/ergo-blockchain-research-driven-cypherpunk-aligned", description: "Academic foundations of Ergo", badge: "Philosophy", priority: 1 },
      { type: "blog", title: "Ergo Manifesto", url: "/blog/ergo-manifesto", description: "Vision and principles", badge: "Manifesto", priority: 1 }
    ],
    
    visuals: [
      { type: "infographic", title: "eUTXO vs Accounts", url: "/infographics/eutxo-vs-accounts-vs-classic-utxo", description: "Comparing blockchain models", priority: 1 },
      { type: "infographic", title: "NiPoPoWs Explained", url: "/infographics/ergo-nipopows-scalable-trustless-light-clients", description: "Light client technology", priority: 1 },
      { type: "infographic", title: "ErgoScript Cypherpunk", url: "/infographics/ergoscript-cypherpunk-code-of-freedom", description: "Smart contract philosophy", priority: 2 }
    ],
    
    relatedTags: ["technology", "eUTXO", "ErgoScript", "NiPoPoWs", "Sigma Protocols", "smart contracts", "blockchain"],
    
    keyTerms: [
      { term: "eUTXO", slug: "eutxo", shortDefinition: "Extended UTXO model combining Bitcoin security with smart contract flexibility" },
      { term: "ErgoScript", slug: "ergoscript", shortDefinition: "Functional smart contract language with native Sigma Protocol support" },
      { term: "NiPoPoWs", slug: "nipopows", shortDefinition: "Proofs that compress blockchain history to kilobytes" },
      { term: "Boxes", slug: "boxes", shortDefinition: "eUTXO containers holding value, tokens, and contract data" },
      { term: "Subblocks", slug: "subblocks", shortDefinition: "Technology for faster transaction confirmations" },
      { term: "Velvet Forks", slug: "velvet-forks", shortDefinition: "Soft protocol upgrades without hard forks" }
    ],
    
    relatedQuestions: [
      { question: "What is eUTXO?", href: "/questions/what-is-eutxo" },
      { question: "How does ErgoScript work?", href: "/questions/how-ergoscript-works" },
      { question: "What are NiPoPoWs?", href: "/questions/what-are-nipopows" },
      { question: "What is storage rent?", href: "/questions/what-is-storage-rent" }
    ],
    
    relatedTopics: ["ergo-defi", "ergo-privacy", "ergo-mining"],
    
    icon: "Code",
    color: "blue",
    publishDate: "2025-01-01",
    updatedDate: "2025-11-26"
  },

  // ==================== PHILOSOPHY / FREEDOM ====================
  {
    slug: "ergo-philosophy",
    title: "Ergo Philosophy",
    subtitle: "Cypherpunk Values for Financial Freedom",
    seoTitle: "Ergo Philosophy — Fair Launch & Cypherpunk Values",
    seoDescription: "Money without masters. Fair launch, no pre-mine, no VC control. Cypherpunk values, financial sovereignty, open-source community.",
    keywords: ["Ergo philosophy", "cypherpunk", "fair launch", "financial freedom", "decentralization", "money without masters"],
    
    heroStatement: "Money without masters. Finance without permission.",
    
    introduction: "Ergo isn't just a blockchain - it's a statement about what cryptocurrency should be. In a world where many projects are VC-backed, pre-mined, and designed around insider allocation, Ergo represents a return to first principles. No pre-mine. No ICO. No VC allocation. ERG is issued block by block: 95.57% to miners and 4.43% to a treasury, which was paid out during the first 2.5 years. This removes a major insider overhang and gives decentralization a stronger starting point. Long-term governance still depends on open participation, but there is no launch-era token majority reserved for insiders.",
    
    whatMakesUnique: "Ergo was built by people who remember why Bitcoin was created: to provide an alternative to a financial system that serves the powerful at the expense of everyone else. The Ergo Manifesto articulates a vision of financial tools for ordinary people, not just sophisticated traders or wealthy investors. Privacy is a right, not a feature to be regulated away. Self-custody is the default, not an option. And the technology is designed to remain accessible - ASIC-resistant mining, light clients, low fees - so that participation isn't limited to those with resources.",
    
    keyDifferentiators: [
      "Fair launch: no pre-mine, no ICO, no VC allocation",
      "Cypherpunk values: privacy, self-custody, censorship resistance",
      "Community-owned: no controlling foundation or company",
      "Accessible: designed for ordinary people, not just institutions",
      "Long-term thinking: sustainability over short-term gains"
    ],
    
    sections: [
      { id: "manifesto", title: "The Ergo Manifesto", description: "Core principles and vision" },
      { id: "fair-launch", title: "Fair Launch", description: "Why distribution matters" },
      { id: "freedom", title: "Financial Freedom", description: "Tools for sovereignty" },
      { id: "future", title: "Building the Future", description: "What we're working toward" }
    ],
    
    startHere: [
      { type: "blog", title: "Ergo Manifesto", url: "/blog/ergo-manifesto", description: "The founding vision of Ergo", badge: "Essential", priority: 1 },
      { type: "infographic", title: "Money Without Masters", url: "/infographics/money-without-masters-ergo-vs-banks-and-vc-crypto", description: "Ergo vs traditional finance and VC crypto", badge: "Visual", priority: 1 },
      { type: "infographic", title: "Who Actually Needs Ergo", url: "/infographics/who-actually-needs-ergo", description: "Real-world use cases for financial freedom", badge: "Use Cases", priority: 1 }
    ],
    
    buildWithIt: [
      { type: "playbook", title: "Escape Financial Repression", url: "/playbooks/escape-financial-repression", description: "Practical guide to financial sovereignty", badge: "Guide", priority: 1 },
      { type: "glossary", title: "Fair Launch", url: "/learn/glossary/fair-launch", description: "What fair launch means", badge: "Concept", priority: 1 },
      { type: "compare", title: "Ergo vs VC Chains", url: "/compare/ergo-vs-vc-chains", description: "Why fair launch matters", badge: "Comparison", priority: 2 }
    ],
    
    philosophy: [
      { type: "infographic", title: "Financial Repression Stack", url: "/infographics/what-we-are-fighting-against-financial-repression-stack", description: "What we're building against", badge: "Context", priority: 1 },
      { type: "infographic", title: "Powered by Builders", url: "/infographics/powered-by-builders-designed-for-freedom", description: "Community-driven development", badge: "Community", priority: 1 },
      { type: "infographic", title: "VC Chain vs Ergo", url: "/infographics/vc-chain-vs-ergo-fair-launch", description: "Fair launch vs VC funding", badge: "Comparison", priority: 2 }
    ],
    
    visuals: [
      { type: "infographic", title: "Who Starts With Coins", url: "/infographics/who-starts-with-the-coins-vc-allocation-vs-ergo-supply", description: "Token distribution comparison", priority: 1 },
      { type: "infographic", title: "How It Starts", url: "/infographics/how-it-starts-vc-chain-vs-ergo", description: "Project origins comparison", priority: 2 },
      { type: "infographic", title: "Engineered for Global Settlement", url: "/infographics/engineered-for-global-settlement-ergo", description: "Long-term vision", priority: 2 }
    ],
    
    relatedTags: ["philosophy", "cypherpunk", "fair launch", "freedom", "decentralization", "manifesto", "sovereignty"],
    
    keyTerms: [
      { term: "Fair Launch", slug: "fair-launch", shortDefinition: "No pre-mine, no ICO, no investor allocation" },
      { term: "Cypherpunk", slug: "cypherpunk", shortDefinition: "Movement advocating privacy and cryptography for social change" },
      { term: "Self-Custody", shortDefinition: "Holding your own keys, controlling your own assets" },
      { term: "Censorship Resistance", slug: "censorship-resistance", shortDefinition: "Ability to transact without permission from any authority" },
      { term: "Financial Sovereignty", shortDefinition: "Complete control over your financial life" }
    ],
    
    relatedQuestions: [
      { question: "Why does fair launch matter?", href: "/questions/why-ergo-fair-launch-matters" },
      { question: "How to escape financial repression?", href: "/questions/how-to-escape-financial-repression-with-ergo" },
      { question: "Is Ergo a good investment?", href: "/questions/is-ergo-a-good-investment" }
    ],
    
    relatedTopics: ["ergo-privacy", "ergo-mining"],
    
    icon: "Lightbulb",
    color: "rose",
    publishDate: "2025-01-01",
    updatedDate: "2025-11-26"
  },

  // ==================== SUSTAINABILITY ====================
  {
    slug: "ergo-sustainability",
    title: "Ergo Sustainability",
    subtitle: "Built to Last: Long-Term Economics and Security",
    seoTitle: "Ergo Sustainability — Storage Rent & Long-Term Security",
    seoDescription: "How Ergo stays sustainable forever. Storage rent for miner revenue, capped emission, state management. Economic security beyond block rewards.",
    keywords: ["Ergo sustainability", "storage rent", "emission schedule", "blockchain sustainability", "miner revenue", "state bloat"],
    
    heroStatement: "A blockchain designed for centuries, not quarters.",
    
    introduction: "Most blockchains face a fundamental problem: what happens when block rewards run out? Bitcoin's security budget relies on fees that may not materialize. PoS chains depend on perpetual inflation. Ergo solves this with storage rent - a small fee on dormant UTXOs that provides sustainable miner revenue forever. Combined with a carefully designed emission schedule and state management, Ergo is built for genuine long-term sustainability, not just the next market cycle.",
    
    whatMakesUnique: "Storage rent isn't just about miner revenue - it's about blockchain health. By incentivizing the cleanup of unused state, Ergo prevents the bloat that makes full nodes increasingly expensive to run. Lost coins gradually return to circulation instead of being locked forever. And because rent is only charged on boxes untouched for 4+ years, active users are unaffected. This is sustainability through design, not hope.",
    
    keyDifferentiators: [
      "Storage rent: sustainable miner revenue after emission ends",
      "State cleanup: incentivizes removing unused data",
      "Lost coin recovery: dormant coins return to circulation",
      "Predictable emission: known supply schedule",
      "Full node affordability: manageable state size forever"
    ],
    
    sections: [
      { id: "overview", title: "Sustainability Overview", description: "How Ergo ensures long-term viability" },
      { id: "storage-rent", title: "Storage Rent", description: "The key sustainability mechanism" },
      { id: "economics", title: "Economic Model", description: "Emission, fees, and incentives" },
      { id: "future", title: "Long-Term Vision", description: "Ergo in 50+ years" }
    ],
    
    startHere: [
      { type: "technology", title: "Storage Rent", url: "/technology/storage-rent", description: "Core sustainability mechanism", badge: "Core", priority: 1 },
      { type: "infographic", title: "Three Pillars", url: "/infographics/three-pillars-ergos-sustainability", description: "Ergo's sustainability model", badge: "Visual", priority: 1 },
      { type: "blog", title: "Storage Rent Explained", url: "/blog/storage-rent", description: "Deep dive into storage rent", badge: "Essential", priority: 1 }
    ],
    
    buildWithIt: [
      { type: "glossary", title: "Storage Rent", url: "/learn/glossary/storage-rent", description: "Technical definition", badge: "Concept", priority: 1 },
      { type: "glossary", title: "Emission Schedule", url: "/learn/glossary/emission-schedule", description: "ERG supply schedule", badge: "Economics", priority: 1 },
      { type: "technology", title: "Adaptive Emission", url: "/technology/adaptive-emission", description: "How ERG is issued and what miners vote on", badge: "Technical", priority: 2 }
    ],
    
    philosophy: [
      { type: "infographic", title: "Storage Rent vs State Bloat", url: "/infographics/ergo-storage-rent-preventing-blockchain-bloat-rewarding-miners", description: "Why storage rent matters", badge: "Comparison", priority: 1 },
      { type: "infographic", title: "Engineered for Global Settlement", url: "/infographics/engineered-for-global-settlement-ergo", description: "Long-term vision", badge: "Vision", priority: 2 }
    ],
    
    visuals: [
      { type: "infographic", title: "Storage Rent Infographic", url: "/infographics/ergo-storage-rent-preventing-blockchain-bloat-rewarding-miners", description: "Visual explanation", priority: 1 }
    ],
    
    relatedTags: ["sustainability", "storage rent", "emission", "economics", "long-term", "miners"],
    
    keyTerms: [
      { term: "Storage Rent", slug: "storage-rent", shortDefinition: "Fee on dormant boxes providing sustainable miner revenue" },
      { term: "Emission Schedule", slug: "emission-schedule", shortDefinition: "Predetermined release of new ERG through mining" },
      { term: "State Bloat", slug: "state-bloat-management", shortDefinition: "Growth of blockchain state making nodes expensive" },
      { term: "Adaptive Emission", shortDefinition: "A fixed supply, rewards spread until about 2045, and network parameters set by miner votes" }
    ],
    
    relatedQuestions: [
      { question: "What is storage rent?", href: "/questions/what-is-storage-rent" }
    ],
    
    relatedTopics: ["ergo-mining", "ergo-technology"],

    icon: "Leaf",
    color: "green",
    publishDate: "2025-01-01",
    updatedDate: "2025-11-26"
  },

  // ==================== AGENT ECONOMY ====================
  {
    slug: "agent-economy",
    title: "Agent Economy on Ergo",
    subtitle: "Programmable settlement for autonomous agent work",
    seoTitle: "Agent Economy on Ergo — Accord, Receipts & Programmable Settlement",
    seoDescription: "Accord models agent work agreements, verification receipts, settlement receipts and wallet policy, with Ergo as the first reference programmable-settlement rail.",
    keywords: ["agent economy", "AI agent payments", "autonomous agent blockchain", "ergo agent payments", "note reserve tracker", "acceptance predicate", "ChainCash", "Fleet SDK", "machine-to-machine payments", "programmable IOU"],

    heroStatement: "Agents need more than payment: they need agreements, verification, settlement records and spending policy.",

    introduction: "Autonomous AI agents are a new kind of economic actor. They need to request paid work, prove or authorize payment, verify completion, record settlement and stay inside explicit spending policies. Accord explores this workflow with Ergo as the first reference programmable-settlement rail.",

    whatMakesUnique: "Ergo's eUTXO model, ErgoScript, native tokens and Babel-fee-style fee abstraction make it a strong settlement rail for agent workflows. Note/Reserve/Tracker and Acceptance Predicate flows are reference patterns and prototypes unless a specific implementation is audited and explicitly marked production-ready.",

    keyDifferentiators: [
      "Accord Agreements: explicit work terms for autonomous agents",
      "Verification Receipts: machine-readable proof that work was accepted or rejected",
      "Settlement Receipts: a durable record of how payment settled",
      "Agent Wallet Policy: spending caps, allowlists and approval thresholds",
      "Ergo rail: deterministic eUTXO settlement and expressive ErgoScript"
    ],

    sections: [
      { id: "accord", title: "Accord", description: "Agreement, verification and settlement receipt flow" },
      { id: "why-ergo", title: "Why Ergo", description: "Why Ergo is the first programmable settlement rail" },
      { id: "build", title: "Build", description: "SDKs, quickstart, examples" },
      { id: "reference", title: "Reference Patterns", description: "Note/Reserve/Tracker prototypes and safety posture" }
    ],

    startHere: [
      { type: "blog", title: "How to Pay an AI Agent Only After the Work Is Accepted", url: "/blog/pay-ai-agent-after-work-is-accepted", description: "One job from start to finish, with code that you can run and what happens when the work is bad", badge: "Start Here", priority: 1 },
      { type: "doc", title: "How it works", url: "/agent-economy", description: "The contract that pays an agent for accepted work: who can do what, step by step, and what it does not do", badge: "Guide", priority: 1 },
      { type: "doc", title: "Beyond one payment", url: "/agent-economy/architecture", description: "The whole picture: agreement, check, receipt, limits, credit and reputation, and how much of it exists", badge: "Overview", priority: 1 },
      { type: "technology", title: "Credit between agents", url: "/build/agent-payments", description: "Reserve, Note, Tracker and acceptance predicate: a prototype for the test network", badge: "Prototype", priority: 1 },
      { type: "doc", title: "Ergo Watch", url: "/ergo-watch#agent-economy", description: "Live network, SigmaUSD, mempool, token and prototype agent-economy metrics with source status.", badge: "Metrics", priority: 1 },
      { type: "compare", title: "Ways to pay an AI agent, compared", url: "/agent-economy/vs", description: "x402, MPP, AP2, ERC-8183 and a contract on Ergo: who accepts the work, and what happens when it is bad", badge: "Comparison", priority: 1 }
    ],

    buildWithIt: [
      { type: "doc", title: "Quickstart", url: "/build/quickstart", description: "Download the example and run a whole paid job on your computer, without a wallet and without coins", badge: "Quickstart", priority: 1 },
      { type: "blog", title: "A Two-of-Three Acceptance Contract on Ergo, Line by Line", url: "/blog/two-of-three-acceptance-contract-ergo", description: "What each rule of the contract is for, what breaks without it, and how to change it", badge: "Code", priority: 1 },
      { type: "playbook", title: "7-Step Agent Economy Playbook", url: "/playbooks/build-agent-economy-apps", description: "Reserves, notes and acceptance predicates on the test network, step by step", badge: "Playbook", priority: 1 },
      { type: "doc", title: "GitHub: Accord Protocol", url: "https://github.com/accord-protocol/accord-protocol", description: "Open source examples: basic payment, Note IOU, acceptance predicate", badge: "Code", priority: 1 },
      { type: "doc", title: "Ergo Watch API", url: "/api/ergo-watch", description: "Runtime JSON snapshot for network, mining, emission, SigmaUSD and agent-economy status.", badge: "JSON", priority: 2 },
      { type: "doc", title: "Demos", url: "/demos", description: "Small experiments with payments between agents: a paid API, a paid tool, credit and x402", badge: "Demo", priority: 2 }
    ],

    philosophy: [
      { type: "blog", title: "Agent Economy Manifesto", url: "/blog/agent-economy-manifesto", description: "Why agent commerce needs agreement, verification, policy and programmable settlement", badge: "Vision", priority: 1 },
      { type: "blog", title: "Why AI Agents Need More Than Stripe", url: "/blog/agents-cant-use-stripe", description: "Buying something for a person and settling the work of a program are two different things", badge: "Essential", priority: 1 }
    ],

    visuals: [],

    relatedTags: ["Agent Economy", "AI Payments", "Note", "Reserve", "Tracker", "Acceptance Predicate", "ChainCash", "Fleet SDK", "Babel Fees", "autonomous agents"],

    keyTerms: [
      { term: "Note", slug: "note-bearer-instrument", shortDefinition: "Programmable bearer IOU transferable between agents as payment" },
      { term: "Reserve", slug: "reserve-box", shortDefinition: "Collateral UTxO backing a Note issuance system" },
      { term: "Tracker", slug: "tracker-anti-double-spend", shortDefinition: "On-chain registry preventing double-redemption of Notes" },
      { term: "Acceptance Predicate", slug: "acceptance-predicate", shortDefinition: "ErgoScript condition encoding task completion in the payment itself" },
      { term: "Babel Fees", slug: "babel-fees-agent", shortDefinition: "Pay transaction fees through supported token-to-ERG paths, reducing ERG bootstrapping friction for agents" },
      { term: "ChainCash", slug: "chaincash", shortDefinition: "Open-source prototype reference implementation of the Reserve+Note+Tracker stack — not audited, not production-ready" },
      { term: "Programmable IOU", slug: "programmable-iou", shortDefinition: "A Note with custom acceptance conditions enforced on-chain" },
      { term: "Agent Economy", slug: "agent-economy", shortDefinition: "The emerging system of autonomous AI agents transacting without human intermediaries" }
    ],

    relatedQuestions: [
      { question: "How do x402, MPP, AP2 and ERC-8183 differ from a contract on Ergo?", href: "/agent-economy/vs" },
      { question: "Can I pay an agent with real money today?", href: "/agent-economy/status" },
      { question: "Why do AI agents need more than Stripe?", href: "/blog/agents-cant-use-stripe" },
      { question: "What is a Note in Ergo?", href: "/learn/glossary/note-bearer-instrument" },
      { question: "How do Babel Fees work for agents?", href: "/learn/glossary/babel-fees-agent" }
    ],

    relatedTopics: ["ergo-defi", "ergo-technology"],

    icon: "Bot",
    color: "orange",
    publishDate: "2026-03-20",
    updatedDate: "2026-03-20"
  }
];

// Helper functions
export function getTopicBySlug(slug: string): TopicHub | undefined {
  return topics.find(t => t.slug === slug);
}

export function getAllTopicSlugs(): string[] {
  return topics.map(t => t.slug);
}

export function getRelatedTopics(slugs: string[]): TopicHub[] {
  return topics.filter(t => slugs.includes(t.slug));
}
