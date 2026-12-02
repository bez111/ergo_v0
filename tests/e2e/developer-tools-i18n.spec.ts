import { expect, test } from "@playwright/test"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import type englishMessages from "../../messages/en/developer-tools.json"

function tools(locale: string): typeof englishMessages.developerTools {
  const filename = join(process.cwd(), "messages", locale, "developer-tools.json")
  return JSON.parse(readFileSync(filename, "utf8")).developerTools
}

const languages = ["en", "ru", "zh-cn", "zh-tw", "tr", "ko-kr", "es", "pt-br", "ja", "de", "fr", "it"]

test("each developer workbench serves its own translated metadata and keeps its locale", async ({ page }) => {
  test.setTimeout(120_000)
  for (const locale of languages) {
    const prefix = locale === "en" ? "" : "/" + locale
    const url = prefix + "/build/services"
    const response = await page.goto(url, { waitUntil: "commit" })
    expect(response?.status(), locale).toBe(200)
    await expect(page).toHaveURL(url)
    const messages = tools(locale).services
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", messages.aLiveDeveloperWorkbenchForErgoTestnetFaucet)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(messages.fastErgoServicesForBuildersAgentsAndSupport)
    await expect(page.getByRole("heading", { name: messages.testnetFaucet, exact: true })).toBeVisible()
    const common = JSON.parse(readFileSync(join(process.cwd(), "messages", locale, "common.json"), "utf8")).common
    const crumbs = page.getByRole("navigation", { name: common.aria.breadcrumb, exact: true })
    await expect(crumbs.getByRole("link", { name: common.home, exact: true })).toHaveAttribute("href", prefix || "/")
    await expect(crumbs.getByRole("link", { name: messages.build, exact: true })).toHaveAttribute("href", prefix + "/build")
  }
})

test("the localized ErgoScript editor compiles an example and explains invalid constants", async ({ page }, info) => {
  const locale = ({
    chromium: "ru", firefox: "tr", webkit: "ja", "Mobile Chrome": "pt-br", "Mobile Safari": "zh-tw"
  } as Record<string, string>)[info.project.name] || "de"
  const messages = tools(locale).playground
  await page.goto("/" + locale + "/build/playground", { waitUntil: "domcontentloaded" })
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(messages.ergoScriptPlayground)
  const examples = page.getByRole("combobox", { name: messages.example })
  const compile = page.getByRole("button", { name: messages.compile, exact: true })
  const download = page.getByRole("button", { name: messages.downloadJSON })
  await expect(download).toBeEnabled({ timeout: 20_000 })
  await expect(examples).toHaveValue("height-lock")

  // Hold the automatic compilation so the previous result cannot hide a stale export.
  const now = Date.now()
  await page.clock.install({ time: new Date(now) })
  await page.clock.pauseAt(new Date(now + 60_000))
  await examples.selectOption("anyone-can-spend")
  await expect(download).toBeDisabled()
  await page.clock.resume()
  await compile.click()
  const [file] = await Promise.all([page.waitForEvent("download"), download.click()])
  const payload = JSON.parse(readFileSync(await file.path(), "utf8"))
  expect(payload.source).toBe("{ sigmaProp(true) }")
  expect(payload.result.ergoTreeHex).toBe("1906010101d17300")
  expect(payload.result.fleetAddress).toBe("2bG5vMjTtD5nJzoY8U")
  expect(payload.result.sigmaAddress).toBe(payload.result.fleetAddress)
  await expect(page.locator("main").getByRole("link", { name: messages.docs, exact: true })).toHaveAttribute("href", "/docs/developers/ergoscript-languages")
  await page.getByRole("textbox", { name: messages.constantsInput, exact: true }).fill("{")
  await compile.click()
  await expect(page.getByText(messages.invalidJson, { exact: true })).toBeVisible()
  await expect(download).toBeDisabled()
})

test("the localized testnet widget and explorer keep their commands and API targets", async ({ page }) => {
  const locale = "fr"
  const { widget, lookup } = tools(locale)
  await page.goto("/fr/agent-economy/sage-widget", { waitUntil: "domcontentloaded" })
  const demo = page.locator("#create-testnet-receipt")
  await expect(demo.getByRole("heading", { level: 2 })).toHaveText(widget.title)
  await expect(demo.getByRole("textbox", { name: widget.question })).toHaveValue(widget.sample)
  expect(widget.sample).toMatch(/^\/deep /)
  await expect(demo.getByRole("button", { name: widget.request })).toBeEnabled()

  await page.goto("/fr/ergo-watch", { waitUntil: "domcontentloaded" })
  const query = page.getByRole("textbox", { name: lookup.input })
  await query.fill("00ab")
  const link = page.getByRole("link", { name: lookup.confirmed + " " + lookup.confirmedDetail, exact: true })
  await expect(link).toHaveAttribute("href", "https://api.ergoplatform.com/api/v1/transactions/00ab")
})

test.describe("server-rendered developer tools", () => {
  test.use({ javaScriptEnabled: false })

  test("the playground waits for the browser before accepting input", async ({ page }) => {
    const messages = tools("en").playground
    await page.goto("/build/playground", { waitUntil: "domcontentloaded" })
    // Next can stream these controls in a hidden boundary before revealing them.
    // Inspect the actual form controls in the server response regardless of visibility.
    await expect(page.locator("select").filter({ has: page.locator('option[value="height-lock"]') })).toBeDisabled()
    await expect(page.locator("button").and(page.getByText(messages.compile, { exact: true }))).toBeDisabled()
    await expect(page.getByLabel(messages.constantsInput, { exact: true })).toBeDisabled()
  })

  test("headings follow the route language before client JavaScript runs", async ({ page }, info) => {
    const locale = ({ chromium: "ru", firefox: "tr", webkit: "ja", "Mobile Chrome": "de", "Mobile Safari": "zh-tw" } as Record<string, string>)[info.project.name] || "es"
    const labels = tools(locale)
    const pages = [
      ["/build", labels.build.buildOnErgo],
      ["/build/ergo-connect", labels.ergoConnect.connectWalletsDelegateSafelySettleWithProof],
      ["/build/agent-payments/quickstart", labels.paymentQuickstart.buildYourFirstPaidAgentFlowOnErgoCaption],
      ["/build/agent-payments/wallet-agent-runner", labels.walletRunner.aWalletAgentShouldProvePolicyBeforeIt],
      ["/build/agent-payments/policy-playground", labels.policy.breakThePolicyBeforeAWalletEverSees],
      ["/agents/registry", labels.registry.servicesAgentsCanInspectBeforeTheyBuyOr],
    ]
    test.setTimeout(90_000)
    for (const [path, heading] of pages) {
      await page.goto("/" + locale + path, { waitUntil: "domcontentloaded" })
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading)
    }
  })
})

test("developer API links and public schemas share their original URLs across languages", async ({ page }) => {
  await page.goto("/de/agent-economy/launch-kit", { waitUntil: "domcontentloaded" })
  await expect(page.locator('a[href="/api/agent-economy/discovery"]').first()).toBeAttached()
  await page.goto("/fr/build/ergo-connect", { waitUntil: "domcontentloaded" })
  await expect(page.locator('a[href="/.well-known/ergo-connect.json"]').first()).toBeAttached()
  await expect(page.locator('a[href="/agent-economy/ergo-connect.schema.v0.json"]').first()).toBeAttached()
  await expect(page.locator('a[href^="/fr/api/"], a[href^="/fr/.well-known/"]')).toHaveCount(0)
})
