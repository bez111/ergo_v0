/** The header owns the search dialog. Other components, such as the docs sidebar, ask for it with this event. */
export const OPEN_SITE_SEARCH = "ergo:open-site-search"

export function openSiteSearch() {
  window.dispatchEvent(new Event(OPEN_SITE_SEARCH))
}
