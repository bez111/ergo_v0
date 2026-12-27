import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test, type Page } from "@playwright/test"

const { jobDemo: texts, agentHome: home } = JSON.parse(readFileSync(join(process.cwd(), "messages/en/home.json"), "utf8"))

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

test("the demo says when two people pay the agent without the checking program", async ({ page }) => {
  const demo = await open(page)
  await demo.getByRole("checkbox", { name: texts.reviewers[2], exact: true }).check()
  await expect(demo.getByText(texts.withoutProgram)).toBeVisible()
  await demo.getByRole("checkbox", { name: texts.reviewers[1], exact: true }).check()
  await expect(demo.getByText(texts.withoutProgram)).toHaveCount(0)
})

test("an engine that does not load is not an answer of the contract", async ({ page }) => {
  await page.route("**/*.wasm", (route) => route.abort())
  const demo = await open(page)
  await demo.getByRole("button", { name: texts.run }).click()
  await expect(demo.locator("[data-engine]")).toHaveAttribute("data-engine", "failed", { timeout: 30_000 })
  await expect(demo.locator("[data-engine]")).toHaveText(texts.failed)
  await expect(demo.locator("[data-result]")).toHaveAttribute("data-result", "one")
})

test("an engine that disagrees with the recorded answer takes the answer back", async ({ page }) => {
  // The page gets a wrong recording: the program alone is said to be enough.
  await page.route((url) => url.pathname === "/", async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replaceAll("[false,false,false,true,false,true,true,true]", "[false,false,true,true,false,true,true,true]")
    await route.fulfill({ response, body })
  })
  const demo = await open(page)
  await demo.getByRole("checkbox", { name: texts.reviewers[1], exact: true }).check()
  await demo.getByRole("checkbox", { name: texts.reviewers[0], exact: true }).uncheck()
  await expect(demo.locator("[data-result]")).toHaveAttribute("data-result", "paid")
  await demo.getByRole("button", { name: texts.run }).click()
  await expect(demo.locator("[data-result]")).toHaveAttribute("data-result", "differs", { timeout: 60_000 })
  await expect(demo.getByRole("link", { name: texts.differs.report })).toHaveAttribute("href", /github\.com\/bez111\/ergo_v0\/issues\/new/)
})

test("on a wide screen the first screen shows how the second vote moves the money", async ({ page, isMobile }) => {
  test.skip(isMobile, "a phone shows the whole demo right below instead")
  await page.goto("/", { waitUntil: "load" })
  const example = page.getByRole("group").filter({ hasText: home.hero.example })
  await expect(example).toBeInViewport()
  await expect(example.locator("[data-result]")).toHaveAttribute("data-result", "one")
  await example.getByRole("checkbox", { name: texts.reviewers[2], exact: true }).check()
  await expect(example.locator("[data-result]")).toHaveAttribute("data-result", "paid")
  await expect(example.getByRole("status")).toContainText(texts.results.paid.title)
})

test("the contract can be read on the page", async ({ page }) => {
  const demo = await open(page)
  await demo.locator("summary").filter({ hasText: texts.contract }).click()
  await expect(demo.getByText("atLeast(2, reviewers")).toBeVisible()
})
