import { expect, test, type Page } from "@playwright/test"

// English addresses have no language prefix, so the router can mistake /docs for the home page
// of a language called "docs". Such a guess ends in a 404 that is requested again without end.
function countPrefetches(page: Page) {
  const requests = new Map<string, number>()
  page.on("request", request => {
    const url = new URL(request.url())
    if (!url.searchParams.has("_rsc")) return
    const key = `${url.pathname} ${request.headers()["next-router-segment-prefetch"] ?? ""}`
    requests.set(key, (requests.get(key) ?? 0) + 1)
  })
  return () => [...requests].filter(([, count]) => count > 3)
}

for (const home of ["/", "/ru", "/ja"]) {
  test(`links on ${home} and then on the documentation page are not requested over and over`, async ({ page }) => {
    const repeated = countPrefetches(page)
    await page.goto(home, { waitUntil: "load" })
    await page.waitForTimeout(3000)
    expect(repeated()).toEqual([])

    await page.locator('a[href="/docs"]:visible').first().click()
    await expect(page).toHaveURL(/\/docs$/)
    await expect(page.locator("html")).toHaveAttribute("lang", "en")
    await page.waitForTimeout(3000)
    expect(repeated()).toEqual([])
  })
}
