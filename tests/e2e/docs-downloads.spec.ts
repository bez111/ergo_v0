import { expect, test } from "@playwright/test"

test.use({ javaScriptEnabled: false })

test("the Russian documents page links to its mining guide and an embeddable whitepaper", async ({ page, request, baseURL }) => {
  const origin = new URL(baseURL!).origin
  await page.route("**/*", route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
  )
  await page.goto("/ru/docs/resources/documents", { waitUntil: "domcontentloaded" })
  await expect(page.getByRole("link", { name: "Read the mining guide" })).toHaveAttribute("href", "/ru/docs/miners/mining-guides")

  const frame = page.locator('iframe[title^="PDF:"]')
  await frame.evaluate(element => element.scrollIntoView({ block: "center", behavior: "instant" }))
  await expect.poll(() => frame.evaluate(element => {
    const box = element.getBoundingClientRect()
    const y = (Math.max(0, box.top) + Math.min(innerHeight, box.bottom)) / 2
    return document.elementFromPoint(box.left + box.width / 2, y) === element
  })).toBe(true)
  const preview = await frame.getAttribute("src")
  expect(preview).toMatch(/^\/api\/pdf\/documents\//)
  const pdf = await request.get(preview!)
  expect(pdf.status()).toBe(200)
  expect(pdf.headers()["content-type"]).toBe("application/pdf")
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-")
  expect(pdf.headers()["x-frame-options"]).toBe("SAMEORIGIN")
  expect(pdf.headers()["content-security-policy"]).toContain("frame-ancestors 'self'")
})
