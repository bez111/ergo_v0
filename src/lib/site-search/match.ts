export type SearchItemType =
  | "page" | "docs" | "blog" | "glossary" | "playbook" | "pattern" | "topic" | "question" | "infographic" | "project"

export interface SearchItem {
  title: string
  href: string
  section: string
  type: SearchItemType
  tags?: string[]
  excerpt?: string
}

interface Words {
  title: string[]
  tags: string[]
  context: string[]
  excerpt: string[]
}

/** Words that say nothing about the subject, after normalize(). They count only when there is nothing else. */
const FILLER = new Set([
  "a an and are can do does for how i in is it of on or the to vs what where which why with", // English
  "как что где и или в на с со для по о об от до это чем ли мне можно могу", // Russian
  "wie was wo und oder im auf mit fur der die das den ein eine ist ich man kann", // German
  "como que donde y o en con para por de del la el los las un una es puedo", // Spanish
  "comment quoi ou et avec pour du des le les une est l d j je puis peux", // French
  "come che cosa dove e per di della il lo gli i posso", // Italian
  "onde em do da os as um uma", // Portuguese
  "nasıl nasil ne nerede ve veya ile icin bir bu mi mı", // Turkish
].join(" ").split(" "))
const cache = new WeakMap<SearchItem, Words>()

/** Lower case without accents, so that "кошелёк" finds "кошелек" and "Résumé" finds "resume". */
function normalize(text: string): string {
  return text.normalize("NFKD").replace(/\p{M}+/gu, "").toLowerCase()
}

function searchTerms(text: string): string[] {
  return normalize(text).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
}

function wordsOf(item: SearchItem): Words {
  let words = cache.get(item)
  if (!words) {
    words = {
      title: searchTerms(item.title),
      tags: searchTerms((item.tags ?? []).join(" ")),
      context: searchTerms(`${item.section} ${item.href}`),
      excerpt: searchTerms(item.excerpt ?? ""),
    }
    cache.set(item, words)
  }
  return words
}

/** Chinese and Japanese are written without spaces, and two of their characters already are a word. */
const NO_SPACES = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u

/** Points for the best match of one term among the words of one field. */
function fieldScore(term: string, words: string[], exact: number, prefix: number, inside: number): number {
  const anywhere = term.length > 2 || NO_SPACES.test(term)
  let best = 0
  for (const word of words) {
    if (word === term) return exact
    if (word.startsWith(term)) best = Math.max(best, prefix)
    else if ((anywhere && word.includes(term)) || isSameWord(term, word)) best = Math.max(best, inside)
  }
  return best
}

/** Russian words change their endings: "кошелёк" and "кошельки", "майнер" and "майнинг". */
function isSameWord(a: string, b: string): boolean {
  if (!/[\u0400-\u04FF]/.test(a)) return false
  let same = 0
  while (same < a.length && a[same] === b[same]) same++
  return same >= 4 && Math.max(a.length, b.length) - same <= Math.max(3, same - 3)
}

function hasTypoMatch(term: string, words: string[]): boolean {
  const allowed = term.length >= 8 ? 2 : term.length >= 5 ? 1 : 0
  return allowed > 0 && words.some((word) => Math.abs(word.length - term.length) <= allowed && distance(word, term) <= allowed)
}

/** Edits between two words. A swap of two neighbouring letters counts as one. */
function distance(a: string, b: string): number {
  const rows = [Array.from({ length: b.length + 1 }, (_, j) => j)]
  for (let i = 1; i <= a.length; i++) {
    rows[i] = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1)
      }
    }
  }
  return rows[a.length][b.length]
}

function scoreItem(terms: string[], phrase: string, item: SearchItem): number {
  const words = wordsOf(item)
  let total = 0
  let inTitle = false
  for (const term of terms) {
    const titleScore = fieldScore(term, words.title, 12, 9, 5)
    inTitle ||= titleScore > 0
    const direct =
      titleScore +
      fieldScore(term, words.tags, 5, 4, 2) +
      fieldScore(term, words.context, 3, 2, 1) +
      fieldScore(term, words.excerpt, 2, 1, 1)
    const score = direct || (hasTypoMatch(term, words.title) ? 4 : hasTypoMatch(term, words.tags) ? 2 : 0)
    if (!score) return 0
    total += score
  }
  const title = words.title.join(" ")
  if (title === phrase) total += 14
  else if (title.startsWith(phrase)) total += 7
  else if (title.includes(phrase)) total += 4
  // Entry pages first: the words of a page are chosen by hand and say what it is about.
  if (item.type === "page") total += terms.every((term) => words.tags.includes(term)) ? 35 : inTitle ? 10 : 0
  else if (item.type === "project" && inTitle) total += 12
  // Then titles that are about the term and little else.
  return total + terms.length / Math.max(words.title.length, terms.length)
}

/** Items that match every term of the query, best first. */
export function searchSite(query: string, items: readonly SearchItem[]): SearchItem[] {
  const all = searchTerms(query)
  const meaningful = all.filter((term) => !FILLER.has(term))
  const terms = meaningful.length ? meaningful : all
  if (!terms.length) return []
  const phrase = all.join(" ")
  return items
    .map((item) => ({ item, score: scoreItem(terms, phrase, item) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item)
}
