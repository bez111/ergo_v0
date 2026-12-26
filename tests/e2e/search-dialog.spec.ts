import { expect, test } from "@playwright/test"

test("the Russian search dialog finds wallet docs and returns keyboard focus", async ({ page }) => {
  await page.goto("/ru")
  const trigger = page.locator("header button[aria-label]").filter({ has: page.locator("svg.lucide-search") }).first()
  await trigger.focus()
  await trigger.press("Enter")
  const dialog = page.getByRole("dialog")
  const field = dialog.getByRole("searchbox")
  await expect(field).toBeFocused()
  await field.fill("кошелёк")
  await expect(dialog.getByRole("link", { name: /кошельки/i }).first()).toHaveAttribute("href", /wallet/)
  await field.press("Escape")
  await expect(dialog).toHaveCount(0)
  await expect(trigger).toBeFocused()
})

test("the search knows the pages by their translated names and opens a found question", async ({ page }) => {
  await page.goto("/ru/start")
  await page.locator("header button[aria-label]").filter({ has: page.locator("svg.lucide-search") }).first().click()
  const dialog = page.getByRole("dialog")
  await dialog.getByRole("searchbox").fill("майнинг")
  await expect(dialog.getByRole("link").first()).toHaveAttribute("href", "/ru/miners")

  await dialog.getByRole("searchbox").fill("что такое sigmausd")
  await dialog.locator('a[href="/ru/faq#tech-sigmausd"]').click()
  await expect(page).toHaveURL(/\/ru\/faq#tech-sigmausd$/)
  await expect(page.locator("#tech-sigmausd")).toHaveAttribute("open", "")
  await expect(page.locator("#tech-sigmausd p")).toBeInViewport()
})

test("the docs share the site search: one dialog, keyboard selection, no invented previews", async ({ page, isMobile }) => {
  await page.goto("/docs/introduction/autolykos")
  await page.waitForLoadState("networkidle")
  await page.keyboard.press("Control+k")
  const dialog = page.getByRole("dialog")
  await expect(dialog).toHaveCount(1)
  const field = dialog.getByRole("searchbox")
  await field.fill("autolikos")
  await expect(dialog.getByRole("link", { name: /autolykos/i }).first()).toBeVisible()
  await expect(dialog).not.toContainText("Feature 1")
  await field.fill("wallet")
  await expect(dialog.getByRole("link").first()).toHaveAttribute("href", "/wallet")
  await field.press("Enter")
  await expect(page).toHaveURL(/\/wallet$/)
  await expect(dialog).toHaveCount(0)

  if (!isMobile) {
    await page.goto("/docs/introduction/autolykos")
    await page.locator("aside").getByRole("button", { name: /search documentation/i }).click()
    await expect(dialog.getByRole("searchbox")).toBeFocused()
  }
})

test("search still answers when its index cannot be loaded", async ({ page }) => {
  await page.route("**/api/site-search/**", route => route.abort())
  await page.goto("/")
  await page.waitForLoadState("networkidle")
  await page.keyboard.press("Control+k")
  await page.getByRole("dialog").getByRole("searchbox").fill("storage rent")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/\/search\?q=storage%20rent$/)
  await expect(page.getByRole("link", { name: /storage rent/i }).first()).toBeVisible()
})
