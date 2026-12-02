/** Documentation has one public URL per article, shared by every site language. */
export function isDocsPath(pathname: string): boolean {
  return /^\/docs(?:[/?#]|$)/.test(pathname)
}
