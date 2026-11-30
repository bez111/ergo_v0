import { expect, test } from "@playwright/test"

test.use({ javaScriptEnabled: false })

test("documentation HTML has one clean canonical URL for the requested page and locale", async ({ page }) => {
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
    await expect(canonical).toHaveAttribute("href", publicOrigin + pathname)
  }

  const target = "/ru/docs/developers/data-model-apis/composing/chained-transaction"
  await page.goto("/ru/docs/developers/anatomy/transactions/chained.md?ref=old-guide")
  await expect(page).toHaveURL((url) => url.pathname === target && url.searchParams.get("ref") === "old-guide")
  await expect(canonical).toHaveAttribute("href", publicOrigin + target)
})
