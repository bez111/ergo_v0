import { chromium } from "playwright"

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3001"
const NAVIGATION_TIMEOUT_MS = 45_000
const ASSERTION_TIMEOUT_MS = 10_000

const results = []

function record(ok, name, detail = "") {
  results.push({ ok, name, detail })
}

async function makePage(browser, viewport) {
  const page = await browser.newPage({
    viewport,
    deviceScaleFactor: viewport.width < 600 ? 2 : 1,
    isMobile: viewport.width < 600,
  })
  page.setDefaultTimeout(NAVIGATION_TIMEOUT_MS)
  return page
}

async function clickAndExpect({
  browser,
  viewport,
  name,
  start,
  selector,
  expectedPath,
  expectedURLPart,
}) {
  const page = await makePage(browser, viewport)
  try {
    await page.goto(`${BASE_URL}${start}`, { waitUntil: "domcontentloaded", timeout: NAVIGATION_TIMEOUT_MS })
    await page.waitForTimeout(1_200)
    const target = page.locator(selector)
    if ((await target.count()) < 1) throw new Error(`selector not found: ${selector}`)

    const clickable = target.filter({ visible: true }).first()
    await clickable.scrollIntoViewIfNeeded()
    const targetAttr = await clickable.getAttribute("target")

    let observedPage = page
    if (targetAttr === "_blank") {
      const [popup] = await Promise.all([
        page.context().waitForEvent("page", { timeout: NAVIGATION_TIMEOUT_MS }),
        clickable.click(),
      ])
      observedPage = popup
      await observedPage.waitForLoadState("domcontentloaded", { timeout: ASSERTION_TIMEOUT_MS }).catch(() => null)
    } else {
      await clickable.click()
      await page
        .waitForURL((url) => {
          if (expectedPath) return url.pathname === expectedPath
          if (expectedURLPart) return url.href.includes(expectedURLPart)
          return true
        }, { timeout: ASSERTION_TIMEOUT_MS, waitUntil: "commit" })
        .catch(() => null)
      await page.waitForLoadState("domcontentloaded", { timeout: ASSERTION_TIMEOUT_MS }).catch(() => null)
    }

    const url = new URL(observedPage.url())
    if (expectedPath && url.pathname !== expectedPath) {
      throw new Error(`expected path ${expectedPath}, got ${url.pathname}`)
    }
    if (expectedURLPart && !observedPage.url().includes(expectedURLPart)) {
      throw new Error(`expected URL to contain ${expectedURLPart}, got ${observedPage.url()}`)
    }

    record(true, `${viewport.width}w ${name}`, observedPage.url())
    if (observedPage !== page) await observedPage.close()
  } catch (error) {
    record(false, `${viewport.width}w ${name}`, error instanceof Error ? error.message : String(error))
  } finally {
    await page.close()
  }
}

async function openAndAssert({ browser, viewport, name, start, prepare, action, assert }) {
  const page = await makePage(browser, viewport)
  try {
    await prepare?.(page)
    await page.goto(`${BASE_URL}${start}`, { waitUntil: "domcontentloaded", timeout: NAVIGATION_TIMEOUT_MS })
    await page.waitForTimeout(1_200)
    await action?.(page)
    await assert(page)
    record(true, `${viewport.width}w ${name}`, page.url())
  } catch (error) {
    record(false, `${viewport.width}w ${name}`, error instanceof Error ? error.message : String(error))
  } finally {
    await page.close()
  }
}

async function main() {
  const browser = await chromium.launch({ headless: true })
  const desktop = { width: 1440, height: 1000 }
  const mobile = { width: 390, height: 844 }

  const heroLinks = [
    { name: "hero get started", selector: 'section[role="banner"] a[href="/start"]', expectedPath: "/start" },
    { name: "hero developer guides", selector: 'section[role="banner"] a[href="/developers"]', expectedPath: "/developers" },
    {
      name: "hero Inspect live proof",
      selector: 'section[role="banner"] a[href="/agent-economy/live"]',
      expectedPath: "/agent-economy/live",
    },
    {
      name: "hero inspect a testnet receipt",
      selector: 'section[role="banner"] a[href="/agent-economy/first-receipt"]',
      expectedPath: "/agent-economy/first-receipt",
    },
    {
      name: "proof strip Gates",
      selector: 'section[role="banner"] a[href="/agent-economy/proofs"]',
      expectedPath: "/agent-economy/proofs",
    },
    {
      name: "proof strip Full receipt",
      selector: 'section[role="banner"] a[href^="/r/sage/"]',
      expectedPath: "/r/sage/f8752d10a2ece92fbc88065c3b92b94da621ec65943098f43c9e084deb763d81",
    },
  ]

  for (const item of heroLinks) {
    await clickAndExpect({ browser, viewport: desktop, start: "/", ...item })
    await clickAndExpect({ browser, viewport: mobile, start: "/", ...item })
  }

  await clickAndExpect({
    browser,
    viewport: desktop,
    name: "top Get Wallet",
    start: "/",
    selector: 'header a[href="/wallet"]',
    expectedPath: "/wallet",
  })

  await openAndAssert({
    browser,
    viewport: desktop,
    name: "desktop search opens",
    start: "/",
    action: async (page) => {
      await page.waitForTimeout(3_000)
      await page.getByRole("button", { name: /^Search$/ }).click()
    },
    assert: async (page) => {
      const searchInput = page.getByRole("dialog").getByRole("searchbox")
      await searchInput.waitFor({ state: "visible", timeout: ASSERTION_TIMEOUT_MS })
    },
  })

  await openAndAssert({
    browser,
    viewport: desktop,
    name: "desktop language opens",
    start: "/",
    action: async (page) => {
      await page.locator('header button[aria-label="Switch Language"]').click()
    },
    assert: async (page) => {
      const menu = page.locator('[role="menu"], [data-radix-popper-content-wrapper], a[href^="/ru"], a[href^="/de"]')
      if ((await menu.count()) < 1) throw new Error("language menu did not open")
    },
  })

  await openAndAssert({
    browser,
    viewport: mobile,
    name: "mobile menu opens the ErgoScript playground",
    start: "/",
    action: async (page) => {
      await page.getByRole("button", { name: "Open menu", exact: true }).click()
      const drawer = page.getByRole("dialog")
      await drawer.getByRole("button", { name: "Developers", exact: true }).click()
      await drawer.getByRole("link", { name: "ErgoScript playground", exact: true }).click()
    },
    assert: async (page) => {
      await page.waitForURL(url => url.pathname === "/build/playground", {
        timeout: ASSERTION_TIMEOUT_MS,
        waitUntil: "domcontentloaded",
      })
      await page.getByRole("dialog").waitFor({ state: "hidden", timeout: ASSERTION_TIMEOUT_MS })
    },
  })

  const proofLinks = [
    {
      name: "proof JSON API",
      selector: 'a[href="/api/agent-economy/proofs"]',
      expectedPath: "/api/agent-economy/proofs",
    },
    {
      name: "proof Discovery API",
      selector: 'a[href="/api/agent-economy/discovery"]',
      expectedPath: "/api/agent-economy/discovery",
    },
    {
      name: "proof Live hub",
      selector: 'a[href="/agent-economy/live"]',
      expectedPath: "/agent-economy/live",
    },
    {
      name: "proof Launch kit",
      selector: 'a[href="/agent-economy/launch-kit"]',
      expectedPath: "/agent-economy/launch-kit",
    },
  ]

  for (const item of proofLinks) {
    await clickAndExpect({ browser, viewport: desktop, start: "/agent-economy/proofs", ...item })
  }

  await openAndAssert({
    browser,
    viewport: desktop,
    name: "proof filters switch",
    start: "/agent-economy/proofs",
    action: async (page) => {
      await page.locator("article").filter({ hasText: "Public MCP endpoint", hasNotText: "Refreshing proof record" })
        .waitFor({ state: "visible", timeout: NAVIGATION_TIMEOUT_MS })
    },
    assert: async (page) => {
      const board = page.locator("section").filter({ has: page.getByRole("heading", { name: "Inspect the current proof set." }) })
      const cards = board.locator("article")
      const available = new Map()
      for (const category of ["Receipt", "MCP"]) {
        available.set(category, await cards.filter({ has: page.getByText(category, { exact: true }) }).count())
      }
      for (const [button, category] of [["Receipts", "Receipt"], ["MCP", "MCP"]]) {
        const label = page.getByText(category, { exact: true })
        await board.getByRole("button", { name: button, exact: true }).click()
        if (available.get(category)) {
          await cards.filter({ has: label }).first().waitFor({ state: "visible", timeout: ASSERTION_TIMEOUT_MS })
        } else {
          await board.getByText("No proof records match this filter.", { exact: true }).waitFor({ state: "visible" })
        }
        await cards.filter({ hasNot: label }).first().waitFor({ state: "hidden", timeout: ASSERTION_TIMEOUT_MS })
      }
    },
  })

  const mcpRecord = {
    id: "fixture-mcp", kind: "mcp_endpoint", title: "Test MCP record", state: "live", status: "live",
    description: "Endpoint record used for the empty-category check.", updated_at: null,
    primary_url: "/api/agent-economy/proofs", identifiers: {}, checks: [],
  }
  for (const scenario of [
    { name: "empty receipt filter", proofs: [mcpRecord], message: "No proof records match this filter." },
    { name: "empty catalog", proofs: [], message: "No proof records are available." },
    { name: "unavailable catalog", status: 503, message: "Could not load proof records. The explorer will retry automatically." },
  ]) {
    await openAndAssert({
      browser, viewport: desktop, name: "proof " + scenario.name, start: "/agent-economy/proofs",
      prepare: (page) => page.route("**/api/agent-economy/proofs", (route) => route.fulfill({
        status: scenario.status ?? 200,
        json: scenario.status ? { ok: false } : {
          ok: true, generated_at: "2026-01-01T00:00:00Z",
          posture: { label: "testnet", mainnet_ready: false, note: "Testnet fixtures." },
          summary: { proof_count: scenario.proofs.length, live_count: scenario.proofs.length, full_receipt_count: 0,
            chain_only_receipt_count: 0, latest_full_receipt_id: null, gates_live: 0, gates_total: 0, mainnet_gate_status: "closed" },
          surfaces: { human_page: "/agent-economy/proofs", machine_api: "/api/agent-economy/proofs",
            live_hub: "/agent-economy/live", launch_kit: "/agent-economy/launch-kit" },
          proofs: scenario.proofs,
        },
      })),
      assert: async (page) => {
        const board = page.locator("section").filter({ has: page.getByRole("heading", { name: "Inspect the current proof set." }) })
        if (scenario.proofs?.length) {
          await board.getByRole("heading", { name: mcpRecord.title }).waitFor({ state: "visible" })
          await board.getByRole("button", { name: "Receipts", exact: true }).click()
        }
        await board.getByText(scenario.message, { exact: true }).waitFor({ state: "visible" })
        await board.locator("article").first().waitFor({ state: "hidden" })
        const shortlistMessage = scenario.status ? "Receipt data is unavailable." : "No receipts are available."
        await page.getByText(shortlistMessage, { exact: true }).waitFor({ state: "visible" })
      },
    })
  }

  await browser.close()

  const failed = results.filter((result) => !result.ok)
  for (const result of results) {
    console.log(`${result.ok ? "PASS" : "FAIL"} ${result.name}${result.detail ? ` -> ${result.detail}` : ""}`)
  }
  if (failed.length) process.exitCode = 1
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
