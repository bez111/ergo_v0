import { expect, test } from "@playwright/test"

// Search engines, readers and slow connections get the server's HTML first. It has to be complete.
test.use({ javaScriptEnabled: false })

test("pages show their text before any script runs", async ({ page }) => {
  for (const path of ["/", "/use/privacy", "/blog/storage-rent", "/technology/eutxo-model", "/hodlers", "/ru/developers", "/questions/can-ergo-be-traced"]) {
    await page.goto(path)
    const hidden = await page.locator("main").evaluate((main) => {
      const visible = (element: Element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      const headings = [...main.querySelectorAll("h1, h2")]
      return headings.filter((heading) => !visible(heading) && !heading.closest("[role=tabpanel], details, dialog, .sr-only") && !heading.classList.contains("sr-only")).map((heading) => heading.textContent)
    })
    expect(hidden, path).toEqual([])
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible()
  }
})

test("answers open without scripts and match the structured data", async ({ page }) => {
  for (const path of ["/faq", "/use/nfts", "/technology", "/compare/ergo-vs-algorand", "/technology/babel-fees"]) {
    await page.goto(path)
    const structured = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
      scripts.flatMap((script) => {
        const data = JSON.parse(script.textContent ?? "null")
        const nodes = [data, ...(data?.["@graph"] ?? [])]
        return nodes.filter((node) => node?.["@type"] === "FAQPage").map((node) => node.mainEntity.map((item: { name: string }) => item.name))
      }))
    expect(structured.length, `${path}: one FAQPage`).toBe(1)
    const text = (await page.locator("main").textContent() ?? "").replace(/\s+/g, " ")
    for (const question of structured[0]) expect(text, path).toContain(question.replace(/\s+/g, " "))
  }

  await page.goto("/use/nfts")
  const question = page.locator("main details").first()
  await expect(question.locator("summary + div")).toBeHidden()
  await question.locator("summary").click()
  await expect(question.locator("summary + div")).toBeVisible()
})

test("the infographics gallery can be paged and opened", async ({ page }) => {
  await page.goto("/infographics")
  const links = page.locator('main a[href^="/infographics/"]')
  expect(await links.count()).toBeGreaterThan(5)
  await links.first().click()
  await expect(page).toHaveURL(/\/infographics\/.+/)
  await expect(page.locator("main img").first()).toBeVisible()
})
