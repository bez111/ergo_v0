"use client"

import { useCallback, useState } from "react"

const KEY = "searchHistory"
const LIMIT = 10

/** Earlier versions stored objects, or strings, under the same key. */
function read(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    if (!Array.isArray(saved)) return []
    const queries = saved.map((entry) => (typeof entry === "string" ? entry : entry?.query))
    return [...new Set(queries.filter((query): query is string => typeof query === "string" && query.trim() !== ""))].slice(0, LIMIT)
  } catch {
    return []
  }
}

/** Recent searches in this browser. Use it in client-only components: the first render reads storage. */
export function useSearchHistory() {
  const [searchHistory, setSearchHistory] = useState(read)

  const save = useCallback((next: string[]) => {
    setSearchHistory(next)
    try {
      if (next.length) localStorage.setItem(KEY, JSON.stringify(next))
      else localStorage.removeItem(KEY)
    } catch {
      // Private browsing or a full storage: the list still works until the page closes.
    }
  }, [])

  const addToHistory = useCallback((query: string) => save([query, ...read().filter((item) => item !== query)].slice(0, LIMIT)), [save])
  const clearHistory = useCallback(() => save([]), [save])
  return { searchHistory, addToHistory, clearHistory }
}
