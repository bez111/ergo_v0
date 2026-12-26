/** " proof of work " for "Proof-of-Work", so that words can be compared without cutting them apart. */
const words = (text: string) => ` ${text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `

/** Items that share the most tags come first. Items without a common tag are left out. */
export function rankByTags<T>(
  items: readonly T[],
  tags: readonly string[],
  tagsOf: (item: T) => readonly string[],
  tieBreak: (a: T, b: T) => number,
): T[] {
  const wanted = [...new Set(tags.map(words))].filter((tag) => tag.trim())
  return items
    .map((item) => {
      const own = tagsOf(item).map(words)
      return { item, score: wanted.filter((tag) => own.some((other) => other.includes(tag) || (other.trim() && tag.includes(other)))).length }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || tieBreak(a.item, b.item))
    .map(({ item }) => item)
}
