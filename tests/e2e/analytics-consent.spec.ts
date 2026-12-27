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

test("clicks on the code count only with consent", async ({ page }) => {
  await page.route("**/www.googletagmanager.com/**", route => route.fulfill({ contentType: "application/javascript", body: "/* test stub */" }))
  const counted = () => page.evaluate(() => (window as { dataLayer?: ArrayLike<unknown>[] }).dataLayer?.filter(([kind, name]: ArrayLike<unknown>) => kind === "event" && name === "quickstart_copy").length ?? 0)
  const copy = page.locator('button[data-event="quickstart_copy"]')
  await page.goto("/build/quickstart", { waitUntil: "load" })
  await copy.click()
  expect(await counted()).toBe(0)
  await page.evaluate(() => window.localStorage.setItem("ergo.analytics.consent", "granted"))
  await page.reload({ waitUntil: "load" })
  await expect.poll(() => page.evaluate(() => typeof (window as { gtag?: unknown }).gtag)).toBe("function")
  await copy.click()
  await expect.poll(counted).toBe(1)
})
