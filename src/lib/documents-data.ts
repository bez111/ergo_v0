// All PDF documents available on the site
export interface Document {
  title: string
  description: string
  filename: string
  category: 'whitepaper' | 'research' | 'technical' | 'guide'
  author?: string
  year?: number
  pages?: number
  size?: string
  tags?: string[]
}

export const ergoWhitepaper: Document = {
  title: "Ergo: A Resilient Platform For Contractual Money",
  description: "The foundational whitepaper describing Ergo's architecture, eUTXO model, and key innovations.",
  filename: "Ergo- A Resilient Platform For Contractual Money.pdf",
  pages: 22,
  size: "510 kB",
  category: "whitepaper",
  author: "Ergo Developers",
  year: 2019,
  tags: ["eUTXO", "ErgoScript", "Sigma protocols", "Storage rent"]
}

export const coreDocuments: Document[] = [
  ergoWhitepaper,
  {
    title: "ErgoScript: A Cryptocurrency Scripting Language Supporting Noninteractive Zero-Knowledge Proofs",
    description: "Technical paper on ErgoScript language design and Sigma protocol integration.",
    filename: "ErgoScript, a Cryptocurrency Scripting Language Supporting Noninteractive Zero-Knowledge Proofs.pdf",
    pages: 19,
    size: "272 kB",
    category: "research",
    author: "Ergo Developers",
    year: 2019,
    tags: ["ErgoScript", "Zero-knowledge proofs", "Sigma protocols"]
  },
  {
    title: "Advanced ErgoScript Tutorial",
    description: "Comprehensive guide to advanced ErgoScript programming patterns and best practices.",
    filename: "Advanced ErgoScript Tutorial.pdf",
    pages: 12,
    size: "560 kB",
    category: "guide",
    tags: ["ErgoScript", "Tutorial", "Smart contracts", "Programming"]
  },
  {
    title: "Multi-Stage Contracts in the UTXO Model",
    description: "Research on implementing complex multi-stage contracts using the UTXO model.",
    filename: "Multi-Stage Contracts in the UTXO Model.pdf",
    pages: 10,
    size: "241 kB",
    category: "research",
    tags: ["UTXO", "Smart contracts", "Multi-stage protocols"]
  },
]

export function getDocumentUrl(filename: string): string {
  return `/api/pdf/documents/${encodeURIComponent(filename)}`
}
