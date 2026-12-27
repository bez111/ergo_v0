import { expect, test } from "@playwright/test"

test("the blog keeps the reader's language and campaign parameters", async ({ page }) => {
  const response = await page.goto("/ru/blog?utm_source=test")
  expect(response?.status()).toBe(200)
  expect(response?.request().redirectedFrom()).toBeNull()
  expect(new URL(page.url()).searchParams.get("utm_source")).toBe("test")
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/ru\/blog$/)
  const articles = page.locator('main a[href^="/ru/blog/"]')
  expect(await articles.count()).toBeGreaterThan(5)
  await expect(page.locator('main a[href^="/ru/ru/"]')).toHaveCount(0)
})

test("search in the blog filters the list and says when nothing fits", async ({ page }) => {
  await page.goto("/blog")
  const search = page.locator("main").getByRole("searchbox").or(page.locator("main").getByRole("textbox")).first()
  const articles = page.getByRole("region", { name: "Latest Articles" }).or(page.getByRole("region", { name: "Search Results" })).getByRole("article")
  const all = await articles.count()
  await search.fill("storage rent")
  await expect(articles.locator('a[href="/blog/storage-rent"]')).toBeVisible()
  expect(await articles.count()).toBeLessThan(all)
  await search.fill("zzzzqqqq")
  await expect(articles).toHaveCount(0)
})

test("an article that does not exist answers 404", async ({ request }) => {
  for (const path of ["/blog/no-such-article", "/ru/blog/no-such-article", "/no-such-page", "/ru/no-such-page", "/docs/no-such-page"]) {
    expect((await request.get(path)).status(), path).toBe(404)
  }
})

// Robots ask for such files all the time. The address has an extension, so it reaches the pages without a language.
test("a file that does not exist answers 404, not an error", async ({ request }) => {
  for (const path of ["/ads.txt", "/index.html", "/wp-login.php", "/no-such-file.json", "/ru/no-such-file.json", "/no-such-file.txt/blog", "/no-such-file.txt/technology"]) {
    const response = await request.get(path)
    expect(response.status(), path).toBe(404)
    expect(await response.text(), path).toContain("Page Not Found")
  }
})

test("feeds are valid and list the articles", async ({ request }) => {
  const feed = await (await request.get("/blog/feed.json")).json()
  expect(feed.items.length).toBeGreaterThan(10)
  expect(feed.items.every((item: { url: string }) => item.url.includes("/blog/"))).toBe(true)
  const rss = await request.get("/blog/rss.xml")
  expect(rss.status()).toBe(200)
  expect(await rss.text()).toContain("<rss")
})
