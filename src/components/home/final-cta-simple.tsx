"use client"

import { useTranslations } from "next-intl"
import { useEffect, useId, useState } from "react"
import { CheckCircle, Mail, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface FinalCTASimpleProps {
  title?: string
  description?: string
  className?: string
}

const STORAGE_KEY = "ergo-newsletter-subscribed"

/** Newsletter form at the end of a page. The links to Telegram and the like are in the footer right below it. */
export function FinalCTASimple({ title, description, className = "" }: FinalCTASimpleProps) {
  const t = useTranslations("finalCta")
  const id = useId()
  const [state, setState] = useState<"idle" | "sending" | "done" | "known">("idle")
  const [error, setError] = useState("")

  useEffect(() => {
    try {
      if (localStorage.getItem(STORAGE_KEY) === "true") setState("known")
    } catch {
      // Storage can be blocked. The form then simply stays visible.
    }
  }, [])

  async function subscribe(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const email = new FormData(event.currentTarget).get("email")
    setState("sending")
    setError("")
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          source: "final_cta_simple",
          utmSource: "website",
          utmMedium: "cta_form",
          utmCampaign: "ergo_builders_list",
        }),
      })
      if (!response.ok) {
        setError(t(response.status === 400 ? "errors.invalidEmail" : "errors.subscriptionFailed"))
        setState("idle")
        return
      }
      setState("done")
      try {
        localStorage.setItem(STORAGE_KEY, "true")
      } catch {
        // The subscription itself went through.
      }
    } catch {
      setError(t("errors.network"))
      setState("idle")
    }
  }

  const known = state === "known"
  return (
    <section className={`px-4 py-12 md:py-16 ${className}`} aria-labelledby={`${id}-title`}>
      <div className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-black/80 p-6 text-center backdrop-blur-sm transition-colors duration-300 hover:border-orange-400/40 sm:p-10">
        <div className="mb-4 inline-flex items-center gap-4">
          <div className={`hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border sm:flex ${known ? "border-green-500/30 bg-green-500/20 text-green-400" : "border-orange-500/30 bg-orange-500/20 text-orange-400"}`} aria-hidden="true">
            {known ? <CheckCircle className="h-6 w-6" /> : <Mail className="h-6 w-6" />}
          </div>
          <h2 id={`${id}-title`} className="text-3xl font-bold text-white md:text-4xl">
            {known ? t("alreadyOnList.title") : title ?? t("title")}
          </h2>
        </div>
        <p className={`mx-auto max-w-2xl text-lg text-gray-300 ${known ? "" : "mb-6"}`}>
          {known ? t("alreadyOnList.subtitle") : description ?? t("description")}
        </p>

        <div role="status">
          {state === "done" && (
            <div className="rounded-xl border border-green-500/50 bg-green-500/20 p-6">
              <p className="font-semibold text-green-400">{t("subscribed.label")}</p>
              <p className="text-sm text-gray-300">{t("subscribed.description")}</p>
            </div>
          )}
        </div>

        {(state === "idle" || state === "sending") && (
          <form onSubmit={subscribe} className="mx-auto max-w-md" aria-label={t("form.ariaLabel")}>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Input
                type="email"
                name="email"
                autoComplete="email"
                required
                placeholder={t("form.placeholder")}
                aria-label={t("form.emailLabel")}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={() => setError("")}
                className="flex-1 rounded-xl border-white/20 bg-black/60 text-white placeholder:text-gray-400"
              />
              <Button
                type="submit"
                disabled={state === "sending"}
                className="min-w-[170px] rounded-xl border border-orange-500/50 bg-orange-500 px-6 font-semibold text-black hover:bg-orange-400"
              >
                <Send className="mr-2 h-4 w-4" aria-hidden="true" />
                {state === "sending" ? t("form.subscribingLabel") : t("form.submitLabel")}
              </Button>
            </div>
            {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-orange-300">{error}</p>}
          </form>
        )}
      </div>
    </section>
  )
}
