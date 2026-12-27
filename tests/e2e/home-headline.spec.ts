import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Locator } from "@playwright/test"

function headline(locale: string) {
  const { start, endings } = JSON.parse(readFileSync(join(process.cwd(), "messages", locale, "home.json"), "utf8")).agentHome.hero
  return { start, endings: endings as string[] }
}

/** The headline as a visitor sees it, and whether all of it is on the screen. */
async function visibleHeadline(heading: Locator) {
  return heading.evaluate((element) => {
    const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    let text = ""
    let fits = true
    while (nodes.nextNode()) {
      const node = nodes.currentNode
      if (getComputedStyle(node.parentElement!).visibility !== "visible") continue
      text += node.textContent
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const { left, right } of range.getClientRects()) fits &&= left >= -1 && right <= document.documentElement.clientWidth + 1
    }
    return { text: text.trim(), fits, height: element.getBoundingClientRect().height }
  })
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("the whole headline is on the page and fits every width", async ({ page }) => {
    const { start, endings } = headline("en")
    await page.goto("/", { waitUntil: "load" })
    const heading = page.getByRole("heading", { level: 1, name: `${start} ${endings[0]}`, exact: true })
    for (const width of [320, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await expect.poll(() => visibleHeadline(heading)).toMatchObject({ text: `${start} ${endings[0]}`, fits: true })
    }
  })
})

test("the ending changes, the page does not jump, and nothing moves for visitors who asked for that", async ({ page }) => {
  const { start, endings } = headline("ru")
  await page.setViewportSize({ width: 360, height: 800 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/ru", { waitUntil: "load" })
  const heading = page.getByRole("heading", { level: 1, name: `${start} ${endings[0]}`, exact: true })
  await expect.poll(() => visibleHeadline(heading)).toMatchObject({ text: `${start} ${endings[0]}`, fits: true })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const { height } = await visibleHeadline(heading)

  await page.emulateMedia({ reducedMotion: "no-preference" })
  await expect.poll(async () => (await visibleHeadline(heading)).text, { timeout: 15_000 }).toBe(`${start} ${endings[1]}`)
  expect(await visibleHeadline(heading)).toMatchObject({ fits: true, height })

  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect.poll(() => visibleHeadline(heading)).toEqual({ text: `${start} ${endings[0]}`, fits: true, height })
})
