// Browser links issue GET. Integration calls and URL templates are displayed as code.
export function getEndpointUsage(href: string): string | null {
  const path = href.replace(/^https:\/\/www\.ergoblockchain\.org(?=\/)/, "")
  if (["/api/sage/chat", "/api/sage/quote", "/api/sage/verify-payment"].includes(path)) {
    return `POST ${path}`
  }
  if (path.startsWith("/api/sage/receipt/") && /\{[^}]+\}/.test(path)) {
    return `GET ${path}`
  }
  return null
}
