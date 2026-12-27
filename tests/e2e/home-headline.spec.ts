import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Page } from "@playwright/test"

function headline(locale: string) {
  const { start, end } = JSON.parse(readFileSync(join(process.cwd(), "messages", locale, "home.json"), "utf8")).agentHome.hero
  return `${start} ${end}`
}

/** Whether every line of the headline stands inside the screen. */
const fits = (page: Page) => page.getByRole("heading", { level: 1 }).evaluate((heading) => {
  const range = document.createRange()
  range.selectNodeContents(heading)
  return [...range.getClientRects()].every(({ left, right }) => left >= -1 && right <= document.documentElement.clientWidth + 1)
})

for (const javaScriptEnabled of [true, false]) {
  test.describe(javaScriptEnabled ? "with JavaScript" : "without JavaScript", () => {
    test.use({ javaScriptEnabled })

    test("the headline says when the agent is paid and fits every width", async ({ page }) => {
      for (const [locale, path] of [["en", "/"], ["ru", "/ru"], ["de", "/de"]]) {
        await page.goto(path, { waitUntil: "load" })
        await expect(page.getByRole("heading", { level: 1, name: headline(locale), exact: true })).toBeVisible()
        for (const width of [320, 768, 1024, 1440]) {
          await page.setViewportSize({ width, height: 900 })
          await expect.poll(() => fits(page), { message: `${locale} at ${width}px` }).toBe(true)
        }
      }
    })
  })
}

test("the button of the assistant never covers an action or a choice of the demo on a phone", async ({ page }) => {
  const sage = page.locator('button[aria-haspopup="dialog"]').filter({ hasText: "Ask Sage" })
  /** The actions and choices that lie under the button right now, unless it lets the visitor see and press them. */
  const covered = () => sage.evaluate((sage) => {
    const { opacity, pointerEvents } = getComputedStyle(sage)
    if (opacity === "0" && pointerEvents === "none") return []
    const { left, right, top, bottom } = sage.getBoundingClientRect()
    return [...document.querySelectorAll<HTMLElement>('main h1 ~ * a[class*="border-2"], #try label, #try button, #try summary')]
      .filter((control) => {
        const box = control.getBoundingClientRect()
        return box.width > 0 && box.left < right && box.right > left && box.top < bottom && box.bottom > top
      })
      .map((control) => control.textContent)
  })
  for (const [width, height] of [[320, 640], [390, 844]]) {
    await page.setViewportSize({ width, height })
    await page.goto("/", { waitUntil: "load" })
    const end = await page.locator("#try").evaluate((demo) => demo.getBoundingClientRect().bottom + window.scrollY)
    for (let y = 0; y < end; y += 120) {
      await page.evaluate((top) => window.scrollTo(0, top), y)
      await expect.poll(covered, { message: `${width}px, scrolled to ${y}` }).toEqual([])
    }
    await page.getByRole("heading", { name: "Why on the Ergo blockchain" }).evaluate((heading) => heading.scrollIntoView())
    await expect(sage).toHaveCSS("opacity", "1")
  }
})
