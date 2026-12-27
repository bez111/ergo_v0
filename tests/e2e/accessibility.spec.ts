import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

// One page of every kind. The full site is checked by scripts/mobile-crawl.mjs.
const pages = [
  "/",
  "/ru",
  "/start",
  "/technology",
  "/technology/oracle-pools",
  "/use/stablecoins",
  "/blog",
  "/blog/oracle-pools-explained",
  "/blog/notes-vs-tokens",
  "/docs",
  "/docs/introduction/eutxo",
  "/docs/developers/ergoscript-languages",
  "/learn/glossary",
  "/learn/glossary/autolykos",
  "/questions",
  "/faq",
  "/infographics",
  "/compare/ergo-vs-algorand",
  "/ecosystem",
  "/miners",
  "/wallet",
  "/agent-economy",
  "/agent-economy/architecture",
  "/agent-economy/vs",
  "/agent-economy/projects",
  "/agent-economy/status",
  "/build/quickstart",
  "/agents",
  "/agents/publish",
  "/build/services",
  "/does-not-exist",
]

test.use({ contextOptions: { reducedMotion: "reduce" } })

for (const path of pages) {
  test(`${path} follows WCAG 2.2 AA as far as a machine can tell`, async ({ page }) => {
    await page.goto(path, { waitUntil: "load" })
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze()
    expect(violations.map(({ id, nodes }) => ({ id, elements: nodes.slice(0, 5).map((node) => node.html.slice(0, 200)) }))).toEqual([])
  })
}

test("keyboard focus leaves floating controls where they are", async ({ page }) => {
  await page.goto("/", { waitUntil: "load" })
  const opener = page.getByRole("button", { name: /sage/i }).last()
  await expect(opener).toBeVisible()
  const before = await opener.boundingBox()
  await page.keyboard.press("Tab")
  await opener.focus()
  await expect(opener).toBeFocused()
  expect(await opener.boundingBox()).toEqual(before)
})
