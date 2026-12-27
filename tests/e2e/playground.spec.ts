import { readFileSync } from "node:fs"
import { join } from "node:path"
import { expect, test } from "@playwright/test"

const read = (path: string) => JSON.parse(readFileSync(join(process.cwd(), path), "utf8"))
const recorded = read("examples/pay-on-acceptance/recorded.json")
const texts = read("messages/en/developer-tools.json").developerTools.playground
const own = { source: "{ sigmaProp(HEIGHT > 7) }", constantsJson: "", network: "testnet" }
const saved = () => JSON.parse(window.localStorage.getItem("ergoscript-playground-v1") ?? "null")?.source

test("the quickstart leads to the contract itself, and the visitor's own draft survives", async ({ page }) => {
  await page.goto("/build/quickstart", { waitUntil: "load" })
  await page.evaluate((draft) => window.localStorage.setItem("ergoscript-playground-v1", JSON.stringify(draft)), own)
  await page.getByRole("link", { name: "Change the contract in the playground" }).first().click()
  await expect(page).toHaveURL(/\/build\/playground$/)
  await expect(page.getByRole("combobox", { name: texts.example })).toHaveValue("pay-on-acceptance")
  // The same bytes as in the example: what a visitor changes here is the real contract.
  await expect(page.getByText(recorded.ergoTree, { exact: true }).first()).toBeAttached({ timeout: 30_000 })
  expect(await page.evaluate(saved)).toBe(recorded.source)

  await page.getByRole("button", { name: texts.backToDraft }).click()
  await expect.poll(() => page.evaluate(saved)).toBe(own.source)
  await expect(page.getByRole("button", { name: texts.backToDraft })).toHaveCount(0)
})
