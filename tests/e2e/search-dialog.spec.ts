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
