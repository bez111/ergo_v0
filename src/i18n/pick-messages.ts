type Messages = Record<string, unknown>

/** Texts that the header, footer, search, breadcrumbs and newsletter form need on every page. */
export const SHARED_MESSAGES = [
  "common", "finalCta", "footer", "interfaceLabels", "language", "navigation", "search",
] as const

/**
 * Copies only the listed branches, such as "technology.nipopows". Everything that a
 * client component receives is part of the HTML, so pages send just what they show.
 * An unknown branch throws, which stops the build instead of showing raw keys.
 */
export function pickMessages(messages: Messages, paths: readonly string[]): Messages {
  const picked: Messages = {}
  for (const path of paths) {
    const keys = path.split(".")
    const last = keys.pop()!
    let from: unknown = messages
    let to = picked
    for (const key of keys) {
      from = (from as Messages | undefined)?.[key]
      to = (to[key] ??= {}) as Messages
    }
    const value = (from as Messages | undefined)?.[last]
    if (value === undefined) throw new Error(`Unknown message branch: ${path}`)
    to[last] = value
  }
  return picked
}
