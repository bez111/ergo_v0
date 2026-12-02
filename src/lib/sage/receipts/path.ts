/** Receipt identifiers link browser activity to a public payment. Exclude the whole path. */
export function isSageReceiptPath(path: string): boolean {
  return /(?:^|\/)(?:r\/sage|api\/sage\/receipt)(?:\/|[?#]|$)/i.test(path)
}
