import { expect, test } from "@playwright/test"

test.use({ javaScriptEnabled: false })

test("the pages about paying agents and grants are found by the words people use", async ({ page }) => {
  for (const [prefix, query, path] of [
    ["", "Grants", "/ecosystem/grants"],
    ["", "escrow for agents", "/agent-economy"],
    ["", "x402", "/agent-economy/vs"],
    ["/ru", "x402", "/agent-economy/vs"],
    ["", "reputation", "/agent-economy/architecture"],
    ["/ru", "платить агенту", "/agent-economy"],
    ["/ru", "быстрый старт", "/build/quickstart"],
  ]) {
    await page.goto(`${prefix}/search?q=${encodeURIComponent(query)}`)
    const results = page.locator("main section").filter({ has: page.getByRole("searchbox") })
    await expect(results.locator(`a[href="${prefix}${path}"]`)).toHaveCount(1)
  }
})

test("the published search URL renders results and accepts a new query without JavaScript", async ({ page }) => {
  const response = await page.goto("/ru/search?q=wallet")
  expect(response?.status()).toBe(200)
  const results = page.locator("main section").filter({ has: page.getByRole("searchbox") })
  await expect(results.getByRole("link", { name: /wallet/i }).first()).toHaveAttribute("href", /^\/ru\//)
  const input = results.getByRole("searchbox")
  await input.fill("кошелёк")
  await input.press("Enter")
  await expect(results.getByRole("link", { name: /кошельки/i }).first()).toHaveAttribute("href", /wallet/)
  await input.fill("zzzxxyyqqq")
  await input.press("Enter")
  await expect(page).toHaveURL(/\/ru\/search\?q=zzzxxyyqqq$/)
  await expect(results).toContainText("Ничего не найдено")
  await expect(results.getByRole("link")).toHaveCount(0)
})
