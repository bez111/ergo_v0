import { expect, test } from "@playwright/test"

test.use({ javaScriptEnabled: false })

test("documentation HTML has one clean canonical URL for the English article, including localized bookmarks", async ({ page }) => {
  await page.goto("/docs", { waitUntil: "domcontentloaded" })
  const docsUrl = await page.locator('meta[property="og:url"]').getAttribute("content")
  const publicOrigin = new URL(docsUrl!).origin
  const canonical = page.locator('link[rel="canonical"]')
  await expect(canonical).toHaveAttribute("href", publicOrigin + "/docs")

  for (const pathname of [
    "/docs/why-ergo",
    "/docs/developers/box/assets",
    "/ru/docs/introduction/key-features",
    "/fr/docs/miners",
  ]) {
    const response = await page.goto(pathname + "?utm_source=test", { waitUntil: "domcontentloaded" })
    expect(response?.status()).toBe(200)
    await expect(canonical).toHaveCount(1)
    const englishPath = pathname.replace(/^\/(ru|fr)(?=\/docs)/, "")
    await expect(page).toHaveURL(url => url.pathname === englishPath && url.searchParams.get("utm_source") === "test")
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('link[rel="alternate"][hreflang]:not([hreflang="en"]):not([hreflang="x-default"])')).toHaveCount(0)
    await expect(canonical).toHaveAttribute("href", publicOrigin + englishPath)
  }

  const target = "/docs/developers/data-model-apis/composing/chained-transaction"
  await page.goto("/ru/docs/developers/anatomy/transactions/chained.md?ref=old-guide#guide")
  await expect(page).toHaveURL((url) => url.pathname === target && url.searchParams.get("ref") === "old-guide" && url.hash === "#guide")
  await expect(canonical).toHaveAttribute("href", publicOrigin + target)
})
