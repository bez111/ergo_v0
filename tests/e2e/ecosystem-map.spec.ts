import { expect, test } from "@playwright/test"

test("the ecosystem map leads to a project: a picture on a wide screen, lists on a phone", async ({ page, isMobile }) => {
  await page.goto("/ru/ecosystem/map")
  await page.waitForLoadState("networkidle")
  const project = page.locator("main").getByRole("link", { name: "Rosen Bridge" }).first()

  if (isMobile) {
    await expect(page.locator("main svg[viewBox='0 0 1600 1100']")).toBeHidden()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    await page.locator("main section").getByRole("link", { name: "Rosen Bridge" }).click()
  } else {
    await page.locator("main svg a[aria-label='Rosen Bridge'] text").click()
  }
  await expect(page).toHaveURL(/\/ru\/ecosystem\/rosen-bridge$/)
  await expect(project.or(page.getByRole("heading", { level: 1, name: "Rosen Bridge" })).first()).toBeVisible()
})

test("dragging the map moves it and does not open the project under the pointer", async ({ page, isMobile }) => {
  test.skip(isMobile, "A phone shows lists instead of the picture.")
  await page.goto("/ecosystem/map")
  await page.waitForLoadState("networkidle")
  const label = page.locator("main svg a[aria-label='Rosen Bridge'] text")
  await label.scrollIntoViewIfNeeded()
  const before = (await label.boundingBox())!
  await page.mouse.move(before.x + 5, before.y + 5)
  await page.mouse.down()
  await page.mouse.move(before.x - 95, before.y - 45, { steps: 8 })
  await page.mouse.up()
  await expect(page).toHaveURL(/\/ecosystem\/map$/)
  const after = (await label.boundingBox())!
  expect(Math.round(after.x - before.x)).toBeLessThan(-80)
})
