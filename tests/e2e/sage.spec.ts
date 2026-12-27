import { expect, test, type Page, type Route } from "@playwright/test"

// The model, the signer and the chain are replaced: these tests cover what the visitor sees and what the browser sends.
const event = (name: string, data: object) => `event: ${name}\ndata: ${JSON.stringify(data)}\n\n`
const stream = (tier: "free" | "premium", ...parts: string[]) =>
  [event("tier", { tier }), ...parts.map((text) => event("delta", { text })), event("done", {})].join("")
const answer = (route: Route, body: string) => route.fulfill({ status: 200, contentType: "text/event-stream", body })

async function openSage(page: Page) {
  await page.goto("/start", { waitUntil: "load" })
  await page.getByRole("button", { name: /^Ask Sage/ }).click()
  const panel = page.getByRole("dialog", { name: "Sage chat" })
  await expect(panel.getByRole("textbox", { name: "Message Sage" })).toBeFocused()
  return panel
}

test("Sage answers, keeps the conversation and gives focus back", async ({ page }) => {
  const requests: { messages: { role: string; content: string }[] }[] = []
  await page.route("**/api/sage/chat", (route) => {
    requests.push(route.request().postDataJSON())
    return answer(route, stream("free", "Storage rent keeps the state ", "small. See [Storage Rent](/technology/storage-rent)."))
  })

  const panel = await openSage(page)
  await panel.getByRole("textbox", { name: "Message Sage" }).fill("What is storage rent?")
  await page.keyboard.press("Enter")
  await expect(panel.getByText("Storage rent keeps the state small.")).toBeVisible()
  await expect(panel.getByRole("link", { name: "Storage Rent" })).toHaveAttribute("href", /\/technology\/storage-rent$/)
  expect(requests[0].messages).toEqual([{ role: "user", content: "What is storage rent?" }])

  await page.keyboard.press("Escape")
  await expect(panel).toBeHidden()
  await expect(page.getByRole("button", { name: /^Ask Sage/ })).toBeFocused()

  await page.reload({ waitUntil: "load" })
  await page.getByRole("button", { name: /^Ask Sage/ }).click()
  await expect(panel.getByText("Storage rent keeps the state small.")).toBeVisible()
  await panel.getByRole("button", { name: "Reset conversation" }).click()
  await expect(panel.getByText("Storage rent keeps the state small.")).toHaveCount(0)
})

test("the button makes way for an action of the page, but the keyboard still finds it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/", { waitUntil: "load" })
  const button = page.getByRole("button", { name: /^Ask Sage/ })
  await page.locator("#try label").last().evaluate((choice) => window.scrollBy(0, choice.getBoundingClientRect().bottom - innerHeight + 24))
  await expect(button).toHaveCSS("opacity", "0")

  await button.focus()
  await expect(button).toHaveCSS("opacity", "1")
  await page.keyboard.press("Enter")
  await expect(page.getByRole("textbox", { name: "Message Sage" })).toBeFocused()
  await page.keyboard.press("Escape")
  await expect(button).toBeFocused()
})

test("a failed answer can be asked again and is not sent back to the model", async ({ page }) => {
  const requests: { messages: { role: string; content: string }[] }[] = []
  await page.route("**/api/sage/chat", (route) => {
    requests.push(route.request().postDataJSON())
    return requests.length === 1
      ? answer(route, event("tier", { tier: "free" }) + event("delta", { text: "Half of an" }) + event("error", { message: "Sage is busy." }))
      : answer(route, stream("free", "The whole answer."))
  })

  const panel = await openSage(page)
  await panel.getByRole("textbox", { name: "Message Sage" }).fill("What is a Note?")
  await panel.getByRole("button", { name: "Send message" }).click()
  await expect(panel.getByRole("alert")).toContainText("Sage is busy.")
  await panel.getByRole("button", { name: "Try again" }).click()
  await expect(panel.getByText("The whole answer.")).toBeVisible()
  await expect(panel.getByRole("alert")).toHaveCount(0)
  expect(requests[1].messages).toEqual([{ role: "user", content: "What is a Note?" }])
})

test("a paid question shows its price, accepts the Note and unlocks the answer", async ({ page }) => {
  const question = "/deep How would I build a tracker?"
  const noteBoxId = "a".repeat(64)
  const quote = {
    quoteId: "quote-1",
    taskHash: "b".repeat(64),
    price: "0.001",
    expiresAt: new Date(Date.now() + 600_000).toISOString(),
    receiverAddress: "3WwhifgHTu7ib5ggKKVFaN1J6jFim3u9siPspDRq9JnwcKfLuuxc",
    reserveBoxId: "c".repeat(64),
    deadline: "+120 blocks",
    authorization: "signed-by-the-server",
  }
  const chats: { paymentToken?: string }[] = []
  let verification: { noteBoxId?: string; question?: string; quote?: typeof quote } = {}
  await page.route("**/api/sage/chat", (route) => {
    const body = route.request().postDataJSON()
    chats.push(body)
    return body.paymentToken
      ? answer(route, stream("premium", "A tracker prevents double spending of Notes."))
      : route.fulfill({ status: 402, json: { reason: "explicit_command", rationale: "You asked for a deep answer." } })
  })
  await page.route("**/api/sage/quote", (route) => route.fulfill({ json: { premium: true, quote } }))
  await page.route("**/api/sage/verify-payment", (route) => {
    verification = route.request().postDataJSON()
    return route.fulfill({ json: { ok: true, paymentToken: "token-1", receiptId: noteBoxId, settlementTxId: "d".repeat(64) } })
  })

  const panel = await openSage(page)
  await panel.getByRole("textbox", { name: "Message Sage" }).fill(question)
  await page.keyboard.press("Enter")
  await expect(panel.getByText("0.001 testnet ERG")).toBeVisible()
  await expect(panel.getByText("You asked for a deep answer.")).toBeVisible()

  const pay = panel.getByRole("button", { name: "Verify & unlock answer" })
  await panel.getByRole("textbox", { name: "Note box id (64 hex)" }).fill("not a box id")
  await expect(pay).toBeDisabled()
  await panel.getByRole("textbox", { name: "Note box id (64 hex)" }).fill(noteBoxId)
  await pay.click()

  await expect(panel.getByText("A tracker prevents double spending of Notes.")).toBeVisible()
  await expect(panel.getByText("premium · paid")).toBeVisible()
  await expect(panel.getByRole("link", { name: /view receipt/i })).toHaveAttribute("href", new RegExp(`/r/sage/${"d".repeat(64)}$`))
  expect(verification).toMatchObject({ noteBoxId, question, quote })
  expect(chats.map(({ paymentToken }) => paymentToken)).toEqual([undefined, "token-1"])
})
