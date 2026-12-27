import { expect, test } from "@playwright/test"

const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://www.ergoblockchain.org"
const locales = ["en", "ru", "zh-cn", "zh-tw", "tr", "ko-kr", "es", "pt-br", "ja", "de", "fr", "it"]
const tools = { "/agents/registry": "WebPage", "/agent-economy/proofs": "Dataset" }

function url(path: string, locale: string) {
  return origin + (locale === "en" ? "" : "/" + locale) + path
}

test("translated agent tools agree on canonical, Open Graph, structured data and hreflang", async ({ page }, info) => {
  const locale = ({ chromium: "ru", firefox: "tr", webkit: "ja", "Mobile Chrome": "pt-br", "Mobile Safari": "zh-tw" } as Record<string, string>)[info.project.name] || "de"
  for (const [path, schemaType] of Object.entries(tools)) {
    const canonical = url(path, locale)
    await page.goto(new URL(canonical).pathname, { waitUntil: "domcontentloaded" })
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical)
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical)
    const alternates = page.locator('link[rel="alternate"][hreflang]')
    await expect(alternates).toHaveCount(13)
    for (const other of locales) {
      await expect(page.locator(`link[hreflang="${Intl.getCanonicalLocales(other)[0]}"]`)).toHaveAttribute("href", url(path, other))
    }
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute("href", url(path, "en"))
    const entities = await page.locator('script[type="application/ld+json"]').evaluateAll(nodes =>
      nodes.flatMap(node => { const value = JSON.parse(node.textContent || "{}"); return value["@graph"] || [value] }))
    expect(entities).toContainEqual(expect.objectContaining({ "@type": schemaType, url: canonical, inLanguage: Intl.getCanonicalLocales(locale)[0] }))
  }
})

test("the page sitemap lists reciprocal translations for translated pages only", async ({ page, request }) => {
  const response = await request.get("/sitemaps/sitemap-pages.xml")
  expect(response.ok()).toBe(true)
  const entries = await page.evaluate(text => {
    const xml = new DOMParser().parseFromString(text, "application/xml")
    const ns = "http://www.sitemaps.org/schemas/sitemap/0.9"
    return Object.fromEntries(Array.from(xml.getElementsByTagNameNS(ns, "url"), node => [
      node.getElementsByTagNameNS(ns, "loc")[0].textContent,
      Object.fromEntries(Array.from(node.getElementsByTagNameNS("http://www.w3.org/1999/xhtml", "link"), link =>
        [link.getAttribute("hreflang"), link.getAttribute("href")])),
    ]))
  }, await response.text())
  for (const path of ["/agent-economy", "/agent-economy/architecture", "/agent-economy/projects", "/agent-economy/status", "/agent-economy/vs", "/build/quickstart", "/agent-economy/proofs", "/miners", "/ecosystem/map"]) {
    for (const locale of locales) {
      const alternates = entries[url(path, locale)]
      expect(Object.keys(alternates)).toHaveLength(13)
      expect(alternates["x-default"]).toBe(url(path, "en"))
      for (const other of locales) expect(alternates[Intl.getCanonicalLocales(other)[0]]).toBe(url(path, other))
    }
  }
  for (const path of ["/agent-economy/live", "/agent-economy/trust", "/ecosystem/grants", "/questions"]) {
    expect(entries[url(path, "en")]).toBeDefined()
    expect(entries[url(path, "ru")]).toBeUndefined()
  }
  // Drafts with sample data stay out.
  for (const path of ["/jobs", "/agents/registry"]) expect(entries[url(path, "en")]).toBeUndefined()
})
