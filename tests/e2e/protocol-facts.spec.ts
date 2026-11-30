import { expect, test } from "@playwright/test"

test("the human and machine-readable supply cap match the sourced fact", async ({ page, request }) => {
  const response = await request.get("/api/protocol-facts")
  expect(response.ok()).toBe(true)
  const fact = (await response.json()).maximumSupply
  expect(fact.value).toBe(97_739_924.5)
  const formatted = fact.value.toLocaleString("en-US")
  for (const path of ["/llms.txt", "/llms-full.txt"]) {
    const text = await (await request.get(path)).text()
    expect(text).toContain(formatted)
    expect(text).toContain(fact.source)
  }
  await page.goto("/docs/why-ergo", { waitUntil: "domcontentloaded" })
  await expect(page.getByText(new RegExp(formatted.replaceAll(".", "\\."))).first()).toBeVisible()
  await expect(page.getByRole("link", { name: "ErgoDocs emission figures" })).toHaveAttribute("href", fact.source)
})
