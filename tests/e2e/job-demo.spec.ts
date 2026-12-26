import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Page } from "@playwright/test"

const texts = JSON.parse(readFileSync(join(process.cwd(), "messages/en/home.json"), "utf8")).jobDemo

const open = async (page: Page) => {
  await page.goto("/#try", { waitUntil: "load" })
  return page.locator("#try")
}

test("the demo answers like the contract: who accepts, when, and what is asked", async ({ page }) => {
  const demo = await open(page)
  const answer = demo.getByRole("status").first()
  const [you, program, translator] = texts.reviewers.map((name: string) => demo.getByRole("checkbox", { name, exact: true }))
  for (const reviewer of [you, program, translator]) await reviewer.setChecked(false)
  await demo.getByRole("radio", { name: texts.before }).check()
  await demo.getByRole("radio", { name: texts.actions.pay }).check()
  await expect(answer).toContainText(texts.results.none.text)
  await you.check()
  await expect(answer).toContainText(texts.results.one.text)
  await translator.check()
  await expect(answer).toContainText(texts.results.paid.title)

  // The reviewers cannot send the money anywhere else, not even all three of them.
  await program.check()
  await demo.getByRole("radio", { name: texts.actions.elsewhere }).check()
  await expect(answer).toContainText(texts.results.elsewhere.text)

  // The client gets the money back after the deadline and not earlier.
  await demo.getByRole("radio", { name: texts.actions.refund }).check()
  await expect(answer).toContainText(texts.results.early.text)
  await demo.getByRole("radio", { name: texts.after }).check()
  await expect(answer).toContainText(texts.results.refunded.title)
})

test("the real contract runs in the browser and agrees with the recorded answers", async ({ page }) => {
  test.setTimeout(90_000)
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  const demo = await open(page)
  await demo.getByRole("checkbox", { name: texts.reviewers[2], exact: true }).check()
  await expect(demo.locator("[data-result]")).toHaveAttribute("data-result", "paid")
  const engine = demo.locator("[data-engine]")
  await demo.getByRole("button", { name: texts.run }).click()
  await expect(engine).toHaveAttribute("data-engine", "done", { timeout: 60_000 })

  // Another choice needs another run: the page never shows an old answer for it.
  await demo.getByRole("checkbox", { name: texts.reviewers[0], exact: true }).setChecked(false)
  await expect(demo.locator("[data-result]")).toHaveAttribute("data-result", "one")
  await expect(engine).toHaveAttribute("data-engine", "idle")
  await demo.getByRole("button", { name: texts.run }).click()
  await expect(engine).toHaveAttribute("data-engine", "done", { timeout: 60_000 })
  expect(errors).toEqual([])
})

test("the contract can be read on the page", async ({ page }) => {
  const demo = await open(page)
  await demo.locator("summary").filter({ hasText: texts.contract }).click()
  await expect(demo.getByText("atLeast(2, reviewers")).toBeVisible()
})
