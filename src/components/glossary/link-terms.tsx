import "server-only"
import { Fragment } from "react"
import { glossaryTerms, type GlossaryTerm } from "@/data/glossary"
import { GlossaryLink } from "./GlossaryLink"

/** Other words for a term. Keywords of the glossary are for search and too broad for links: "ergo", "community", "storage". */
const ALIASES: Record<string, string> = {
  "extended utxo": "eutxo",
  "utxo": "boxes",
  "superblocks": "nipopows",
  "zero-knowledge proofs": "sigma-protocols",
  "zero knowledge proofs": "sigma-protocols",
  "price feeds": "oracle-pools",
  "ageusd": "sigmausd",
  "decentralized finance": "defi",
  "non-fungible tokens": "nfts",
  "recovery phrase": "seed-phrase",
  "mnemonic": "seed-phrase",
  "merkle root": "merkle-tree",
}

/** Terms that are also everyday words: "in order to", "please note". */
const EVERYDAY = new Set([
  "agent context", "algorithm", "analytics", "ape", "burn", "coins", "empowerment", "enthusiast", "flip", "foundation", "incentives",
  "infographic", "interface", "moon", "note", "order", "output", "raffle", "reserve", "resource", "review", "telegram", "token", "tokens", "yield",
])

const words = (text: string) => (text.toLowerCase().match(/[a-z0-9]+/g) ?? []).map((word) => word.replace(/s$/, ""))

/** Lower-case names of every term: its own, its address, both halves of "DEX (Decentralized Exchange)" and longer forms of them. */
const termsByName = new Map<string, GlossaryTerm>()
const add = (name: string, term: GlossaryTerm) => {
  const key = name.trim().toLowerCase()
  if (key.length >= 3 && !EVERYDAY.has(key) && !termsByName.has(key)) termsByName.set(key, term)
}
for (const term of glossaryTerms) {
  add(term.term, term)
  add(term.slug, term)
}
for (const term of glossaryTerms) {
  const halves = term.term.match(/^(.+?)\s*\((.+)\)$/)?.slice(1) ?? []
  halves.forEach((name) => add(name, term))
  for (const keyword of term.keywords) {
    const inKeyword = new Set(words(keyword))
    const longerForm = [term.term, ...halves].some((name) => words(name).length > 1 && words(name).every((word) => inKeyword.has(word)))
    if (longerForm || words(keyword).join("") === words(term.term).join("")) add(keyword, term)
  }
}
for (const [name, slug] of Object.entries(ALIASES)) {
  const term = glossaryTerms.find((entry) => entry.slug === slug)
  if (term) add(name, term)
}

const names = [...termsByName.keys()]
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
const mentions = new RegExp(`\\b(${names.join("|")})\\b`, "gi")

/**
 * Links the first mention of each glossary term. Texts that go through the same
 * linker count as one page, so a term is linked once in all of them.
 */
export function createTermLinker(maxPerText = 2): (text: string) => React.ReactNode {
  const linked = new Set<string>()
  return (text) => {
    const parts: React.ReactNode[] = []
    let end = 0
    let count = 0
    for (const match of text.matchAll(mentions)) {
      const term = termsByName.get(match[0].toLowerCase())
      if (count === maxPerText) break
      if (!term || linked.has(term.slug)) continue
      parts.push(
        <Fragment key={match.index}>
          {text.slice(end, match.index)}
          <GlossaryLink slug={term.slug} hint={term.shortDefinition} variant="subtle">{match[0]}</GlossaryLink>
        </Fragment>,
      )
      linked.add(term.slug)
      end = match.index + match[0].length
      count++
    }
    return parts.length ? [...parts, text.slice(end)] : text
  }
}
