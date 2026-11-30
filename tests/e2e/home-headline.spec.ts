import { expect, test, type Locator } from "@playwright/test"

const english = "Where autonomous work gets paid, proven, and settled."
const russian = "Где автономная работа оплачивается, доказывается и закрывается."

async function visibleLine(heading: Locator) {
  return heading.evaluate((element) => {
    const bounds = element.getBoundingClientRect()
    const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    let text = ""
    let fits = true
    while (nodes.nextNode()) {
      const node = nodes.currentNode
      if (getComputedStyle(node.parentElement!).visibility !== "visible") continue
      text += node.textContent
      const range = document.createRange()
      range.selectNodeContents(node)
      for (const rect of range.getClientRects()) {
        fits &&= rect.left >= Math.max(bounds.left, 0) - 1 &&
          rect.right <= Math.min(bounds.right, document.documentElement.clientWidth) + 1
      }
    }
    return { text: text.replaceAll("\u00a0", " "), fits, height: bounds.height }
  })
}

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false })

  test("the full terminal headline fits at phone, tablet and desktop widths", async ({ page }) => {
    await page.goto("/", { waitUntil: "load" })
    const heading = page.getByRole("heading", { level: 1, name: english, exact: true })
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 })
      await expect.poll(() => visibleLine(heading)).toMatchObject({ text: `> ${english}_`, fits: true })
    }
  })
})

test("typing reserves the full Russian headline's height and respects a motion preference change", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/ru", { waitUntil: "load" })
  const heading = page.getByRole("heading", { level: 1, name: russian, exact: true })
  const fullText = `> ${russian}_`
  await expect.poll(() => visibleLine(heading)).toMatchObject({ text: fullText, fits: true })
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
  const { height } = await visibleLine(heading)

  await page.emulateMedia({ reducedMotion: "no-preference" })
  await expect.poll(() => visibleLine(heading)).toMatchObject({ text: /^> Где авто[^.]*_$/, fits: true, height })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await expect.poll(() => visibleLine(heading)).toEqual({ text: fullText, fits: true, height })
})
