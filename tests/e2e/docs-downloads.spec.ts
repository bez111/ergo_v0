import { expect, test } from "@playwright/test"

test.use({ javaScriptEnabled: false })

test("the Russian documents page links to its mining guide and an embeddable whitepaper", async ({ page, request, baseURL }) => {
  const origin = new URL(baseURL!).origin
  await page.route("**/*", route =>
    new URL(route.request().url()).origin === origin ? route.continue() : route.abort()
  )
  await page.goto("/ru/docs/resources/documents", { waitUntil: "domcontentloaded" })
  await expect(page.getByRole("link", { name: "Read the mining guide" })).toHaveAttribute("href", "/ru/docs/miners/mining-guides")

  const preview = await page.locator('iframe[title^="PDF:"]').getAttribute("src")
  expect(preview).toMatch(/^\/api\/pdf\/documents\//)
  const pdf = await request.get(preview!)
  expect(pdf.status()).toBe(200)
  expect(pdf.headers()["content-type"]).toBe("application/pdf")
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-")
  expect(pdf.headers()["x-frame-options"]).toBe("SAMEORIGIN")
  expect(pdf.headers()["content-security-policy"]).toContain("frame-ancestors 'self'")
})
