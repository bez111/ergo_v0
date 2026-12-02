import { expect, test } from "@playwright/test"

test("analytics loads only after opt-in and stays off after withdrawal", async ({ page }) => {
  let loads = 0
  await page.route("**/www.googletagmanager.com/**", route => {
    loads++
    return route.fulfill({ contentType: "application/javascript", body: "/* test stub */" })
  })
  await page.goto("/legal/privacy")
  const setting = page.getByRole("checkbox", { name: /allow google analytics/i })
  await expect(setting).not.toBeChecked()
  expect(loads).toBe(0)
  await setting.check()
  await expect.poll(() => loads).toBe(1)
  await setting.uncheck()
  expect(await page.evaluate(() => window.localStorage.getItem("ergo.analytics.consent"))).toBe("denied")
  await page.reload()
  await expect(setting).not.toBeChecked()
  expect(loads).toBe(1)
})
