import { expect, test } from "@playwright/test"

test("the documentation has a menu on phones", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/docs/introduction/eutxo")
  const toggle = page.getByRole("button", { name: "Menu", exact: true })
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await toggle.click()
  await expect(toggle).toHaveAttribute("aria-expanded", "true")
  const link = page.locator('nav a[href="/docs/introduction/roadmap"]').first()
  await link.scrollIntoViewIfNeeded()
  await link.click()
  await expect(page).toHaveURL(/\/docs\/introduction\/roadmap$/)
  await expect(page.locator("main h1:visible")).toContainText(/roadmap/i)
})

test("all tabs of a documentation page are in the HTML", async ({ page }) => {
  await page.goto("/docs/introduction/storage-rent")
  const panels = page.locator("main [role=tabpanel]")
  expect(await panels.count()).toBeGreaterThan(1)
  for (const panel of await panels.all()) expect((await panel.textContent())?.length).toBeGreaterThan(50)
})
