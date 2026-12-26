 
// Entity-based SEO & Knowledge Graph Optimization

// Type for entity records keyed by entity name

// Type for knowledge graph items
interface KnowledgeGraphItem {
  "@type": string;
  [key: string]: unknown;
}
// Helps Google understand entities and relationships for better ranking

// Define Ergo-related entities
const entities = {
  // Main Entity - Ergo Platform
  ergoPlatform: {
    "@type": "Thing",
    "@id": "https://www.ergoblockchain.org/#ergo",
    "name": "Ergo Platform",
    "alternateName": ["Ergo", "ERG", "Ergo Blockchain", "ErgoBlockchain"],
    "description": "A PoW/eUTXO blockchain and public proof surface for autonomous work, ERG, ErgoScript smart contracts, DeFi, privacy, GPU mining, and audit-gated settlement",
    "sameAs": [
      "https://www.wikidata.org/wiki/Q106629398", // Wikidata ID
      "https://en.wikipedia.org/wiki/Ergo_(blockchain)",
      "https://www.coingecko.com/en/coins/ergo",
      "https://coinmarketcap.com/currencies/ergo/",
      "https://github.com/ergoplatform"
    ],
    "knowsAbout": [
      "Blockchain Technology",
      "Cryptocurrency",
      "Smart Contracts",
      "Decentralized Finance",
      "Proof of Work",
      "eUTXO",
      "ErgoScript",
      "Sigma Protocols",
      "Autolykos GPU Mining",
      "Babel Fees",
      "Storage Rent",
      "NiPoPoWs",
      "Oracle Pools",
      "ERG",
      "Autonomous Work Settlement",
      "Verifiable Receipts"
    ],
    "subjectOf": {
      "@type": "Book",
      "name": "Ergo Whitepaper",
      "url": "https://ergoplatform.org/en/whitepaper.pdf"
    }
  },
  
  // Person Entities
  alexChepurnoy: {
    "@type": "Person",
    "@id": "https://www.ergoblockchain.org/#alex-chepurnoy",
    "name": "Alexander Chepurnoy",
    "alternateName": ["Alex Chepurnoy", "kushti"],
    "jobTitle": "Co-Founder",
    "worksFor": {
      "@id": "https://www.ergoblockchain.org/#ergo"
    },
    "sameAs": [
      "https://twitter.com/chepurnoy",
      "https://github.com/kushti",
      "https://scholar.google.com/citations?user=XXXXX", // Add actual ID
      "https://www.linkedin.com/in/chepurnoy/"
    ],
    "knowsAbout": [
      "Blockchain",
      "Cryptography",
      "Distributed Systems",
      "Formal Verification"
    ],
    "alumniOf": {
      "@type": "CollegeOrUniversity",
      "name": "Saint Petersburg State University"
    }
  },
  
  // Technology Entities
  ergoScript: {
    "@type": "ComputerLanguage",
    "@id": "https://www.ergoblockchain.org/#ergoscript",
    "name": "ErgoScript",
    "description": "A powerful scripting language for smart contracts on Ergo",
    "creator": {
      "@id": "https://www.ergoblockchain.org/#ergo"
    },
    "programmingParadigm": "Functional",
    "basedOn": "Sigma Protocols",
    "isPartOf": {
      "@id": "https://www.ergoblockchain.org/#ergo"
    }
  },
  
  autolykos: {
    "@type": "Algorithm",
    "@id": "https://www.ergoblockchain.org/#autolykos",
    "name": "Autolykos",
    "alternateName": "Autolykos v2",
    "description": "ASIC-resistant, memory-hard Proof-of-Work consensus algorithm",
    "version": "2.0",
    "creator": {
      "@id": "https://www.ergoblockchain.org/#ergo"
    },
    "isBasedOn": "Equihash",
    "applicationCategory": "Cryptocurrency Mining"
  },
  
  sigmaProtocols: {
    "@type": "TechArticle",
    "@id": "https://www.ergoblockchain.org/#sigma-protocols",
    "name": "Sigma Protocols",
    "description": "Zero-knowledge proof protocols used in ErgoScript",
    "isPartOf": {
      "@id": "https://www.ergoblockchain.org/#ergo"
    },
    "about": [
      "Zero-Knowledge Proofs",
      "Cryptographic Protocols",
      "Privacy"
    ]
  },
  
  // Related Blockchain Entities
  bitcoin: {
    "@type": "Thing",
    "@id": "https://bitcoin.org",
    "name": "Bitcoin",
    "sameAs": "https://www.wikidata.org/wiki/Q131723"
  },
  
  ethereum: {
    "@type": "Thing",
    "@id": "https://ethereum.org",
    "name": "Ethereum",
    "sameAs": "https://www.wikidata.org/wiki/Q24835766"
  },
  
  cardano: {
    "@type": "Thing",
    "@id": "https://cardano.org",
    "name": "Cardano",
    "sameAs": "https://www.wikidata.org/wiki/Q27895823"
  }
}

// Define relationships between entities
const relationships = {
  ergoVsBitcoin: {
    "@type": "ComparisonRelation",
    "compares": [
      { "@id": "https://www.ergoblockchain.org/#ergo" },
      { "@id": "https://bitcoin.org" }
    ],
    "comparisonAspect": [
      "Consensus Mechanism",
      "Smart Contract Support",
      "Mining Algorithm",
      "Supply Model"
    ],
    "conclusion": "Ergo extends Bitcoin's UTXO model with smart contracts"
  },
  
  ergoVsEthereum: {
    "@type": "ComparisonRelation",
    "compares": [
      { "@id": "https://www.ergoblockchain.org/#ergo" },
      { "@id": "https://ethereum.org" }
    ],
    "comparisonAspect": [
      "Data Model",
      "Consensus",
      "Smart Contract Language",
      "Privacy Features"
    ],
    "conclusion": "Ergo uses eUTXO vs Ethereum's account model"
  },
  
  ergoCardanoRelation: {
    "@type": "Relationship",
    "relationshipType": "Technical Similarity",
    "between": [
      { "@id": "https://www.ergoblockchain.org/#ergo" },
      { "@id": "https://cardano.org" }
    ],
    "description": "Both use eUTXO model, founders collaborated at IOHK"
  }
}

// Generate Knowledge Graph JSON-LD
export function generateKnowledgeGraph(pageType: string): object {
  const graph = {
    "@context": "https://schema.org",
    "@graph": [] as KnowledgeGraphItem[]
  }
  
  // Always include main entity
  graph["@graph"].push(entities.ergoPlatform)
  
  // Add page-specific entities
  switch(pageType) {
    case 'home':
      graph["@graph"].push(
        entities.alexChepurnoy,
        entities.ergoScript,
        entities.autolykos,
        entities.sigmaProtocols
      )
      break
      
    case 'technology':
      graph["@graph"].push(
        entities.ergoScript,
        entities.autolykos,
        entities.sigmaProtocols
      )
      break
      
    case 'comparison':
      graph["@graph"].push(
        entities.bitcoin,
        entities.ethereum,
        entities.cardano,
        relationships.ergoVsBitcoin,
        relationships.ergoVsEthereum,
        relationships.ergoCardanoRelation
      )
      break
  }
  
  return graph
}
