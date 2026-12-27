"use client"

import { hasAnalyticsConsent } from "@/lib/analytics-consent"
import { siteConfig } from "@/config/site-config"
import { isSageReceiptPath } from "@/lib/sage/receipts/path"
import { usePathname } from "next/navigation"
import Script from "next/script"
import { useEffect, useRef } from "react"
import { WebVitals } from "./web-vitals"

const GA_ID = siteConfig.googleAnalyticsId

declare global {
  interface Window {
    dataLayer: unknown[]
    gtag?: (...args: [string, ...unknown[]]) => void
  }
}

function pageview(path: string) {
  if (!GA_ID || !hasAnalyticsConsent() || !window.gtag ||
      isSageReceiptPath(window.location.pathname) || isSageReceiptPath(path)) return
  const page = new URL(path, window.location.origin)
  const fields = {
    page_path: page.pathname,
    page_location: page.origin + page.pathname,
    page_referrer: document.referrer ? new URL(document.referrer).origin : "",
  }
  window.gtag("config", GA_ID, { ...fields, send_page_view: false, anonymize_ip: true })
  window.gtag("event", "page_view", fields)
}

export function GoogleAnalytics() {
  const pathname = usePathname()
  const lastPage = useRef<string | null>(null)
  const hidden = !pathname || isSageReceiptPath(pathname)
  useEffect(() => {
    if (GA_ID) Object.assign(window, { [`ga-disable-${GA_ID}`]: hidden || !hasAnalyticsConsent() })
    if (!GA_ID || !hasAnalyticsConsent() || hidden || !pathname) {
      lastPage.current = null
      return
    }
    if (!window.gtag) {
      window.dataLayer ??= []
      // eslint-disable-next-line prefer-rest-params -- Google Tag expects queued commands as Arguments objects.
      window.gtag = function () { window.dataLayer.push(arguments) }
      window.gtag("js", new Date())
    }
    if (lastPage.current !== pathname) {
      pageview(pathname)
      lastPage.current = pathname
    }
  }, [hidden, pathname])

  // A click on something with a data-event counts as an event of that name.
  useEffect(() => {
    if (hidden) return
    const count = ({ target }: MouseEvent) => {
      const name = target instanceof Element && target.closest<HTMLElement>("[data-event]")?.dataset.event
      if (name && hasAnalyticsConsent()) window.gtag?.("event", name)
    }
    document.addEventListener("click", count)
    return () => document.removeEventListener("click", count)
  }, [hidden])

  if (!GA_ID || hidden) return null
  return <>
    <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
    <WebVitals debug={process.env.NODE_ENV === "development"} />
  </>
}
