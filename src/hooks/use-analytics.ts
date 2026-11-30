"use client";

import { hasAnalyticsConsent, setAnalyticsConsent } from "@/lib/analytics-consent";
import { isSageReceiptPath } from "@/lib/sage/receipts/path";
import { siteConfig } from "@/config/site-config";
import { useCallback } from "react";

const GA_ID = siteConfig.googleAnalyticsId || "";

// Window.gtag type is declared in google-analytics.tsx

function canMeasure() {
  return hasAnalyticsConsent() && !isSageReceiptPath(window.location.pathname)
}

export function useAnalytics() {
  const sendPageView = useCallback((path: string) => {
    if (!GA_ID || !canMeasure() || !window.gtag) return;
    const url = new URL(path, window.location.origin);
    if (url.origin === window.location.origin && !isSageReceiptPath(url.pathname)) {
      window.gtag("event", "page_view", { page_path: url.pathname, page_location: url.origin + url.pathname });
    }
  }, []);

  const sendEvent = useCallback(
    ({
      action,
      category,
      label,
      value,
    }: {
      action: string;
      category?: string;
      label?: string;
      value?: number;
    }) => {
      if (!GA_ID || !canMeasure() || !window.gtag) return;
      window.gtag("event", action, {
        event_category: category,
        event_label: label,
        value,
      });
    },
    []
  );

  const enableAnalytics = useCallback(() => setAnalyticsConsent(true), []);

  return { sendPageView, sendEvent, enableAnalytics };
}
