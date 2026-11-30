"use client"

import { useSyncExternalStore } from "react"
import { hasAnalyticsConsent, setAnalyticsConsent, subscribeAnalyticsConsent } from "@/lib/analytics-consent"
import { GoogleAnalytics } from "./google-analytics"

const serverDefault = () => false

function useConsent() {
  return useSyncExternalStore(subscribeAnalyticsConsent, hasAnalyticsConsent, serverDefault)
}

export function ConsentedAnalytics() {
  return useConsent() ? <GoogleAnalytics /> : null
}

export function AnalyticsPreference() {
  const enabled = useConsent()
  return (
    <label className="mt-6 flex cursor-pointer items-start gap-3 rounded-lg border border-neutral-600 p-4 text-white">
      <input
        type="checkbox" checked={enabled}
        onChange={event => setAnalyticsConsent(event.currentTarget.checked)}
        className="mt-1 h-5 w-5 shrink-0 accent-orange-400"
      />
      <span>
        <strong>Allow Google Analytics on this browser</strong>
        <span className="mt-1 block text-sm text-neutral-300">Share page visits and feature usage to help improve this site. You can change this choice here at any time.</span>
      </span>
    </label>
  )
}
