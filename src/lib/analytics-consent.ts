import { siteConfig } from "@/config/site-config"

const key = "ergo.analytics.consent"
const change = "ergo-analytics-consent"

export function hasAnalyticsConsent(): boolean {
  if (typeof window === "undefined") return false
  try {
    return window.localStorage.getItem(key) === "granted"
  } catch {
    return false
  }
}

function disableCollection(disabled: boolean) {
  const flag = `ga-disable-${siteConfig.googleAnalyticsId}`
  Object.assign(window, { [flag]: disabled })
}

export function subscribeAnalyticsConsent(notify: () => void) {
  const update = () => {
    disableCollection(!hasAnalyticsConsent())
    notify()
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === key || event.key === null) update()
  }
  window.addEventListener(change, update)
  window.addEventListener("storage", onStorage)
  return () => {
    window.removeEventListener(change, update)
    window.removeEventListener("storage", onStorage)
  }
}

export function setAnalyticsConsent(enabled: boolean) {
  try {
    window.localStorage.setItem(key, enabled ? "granted" : "denied")
  } catch {
    disableCollection(true)
    return
  }
  disableCollection(!enabled)
  if (!enabled) {
    const host = window.location.hostname
    const domains = ["", `; Domain=${host}`]
    if (host === "ergoblockchain.org" || host.endsWith(".ergoblockchain.org")) {
      domains.push("; Domain=ergoblockchain.org")
    }
    for (const cookie of document.cookie.split(";")) {
      const name = cookie.trim().split("=")[0]
      if (/^_ga(?:$|_)/.test(name)) {
        for (const domain of domains) document.cookie = `${name}=; Path=/; Max-Age=0${domain}`
      }
    }
  }
  window.dispatchEvent(new Event(change))
}
