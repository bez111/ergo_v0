"use client"

import { useTranslations } from "next-intl"
import { useEffect, useId, useState } from "react"
import { CheckCircle, Mail, Send } from "lucide-react"
import { FaDiscord, FaTelegram } from "react-icons/fa"
import { FaXTwitter } from "react-icons/fa6"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { siteConfig } from "@/config/site-config"

interface FinalCTASimpleProps {
  title?: string
  description?: string
  className?: string
}

const STORAGE_KEY = "ergo-newsletter-subscribed"

const SOCIAL = [
  { key: "twitterAria", href: siteConfig.twitterLink, icon: FaXTwitter, tone: "text-blue-400 hover:border-blue-500/30 hover:bg-blue-500/10" },
  { key: "telegramAria", href: siteConfig.telegramLink, icon: FaTelegram, tone: "text-cyan-400 hover:border-cyan-500/30 hover:bg-cyan-500/10" },
  { key: "discordAria", href: siteConfig.discordLink, icon: FaDiscord, tone: "text-indigo-400 hover:border-indigo-500/30 hover:bg-indigo-500/10" },
] as const

/** Newsletter form and social links at the end of a page. */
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
    <section className={`px-4 py-20 ${className}`} aria-labelledby={`${id}-title`}>
      <div className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-black/80 p-8 text-center backdrop-blur-sm transition-colors duration-300 hover:border-orange-400/40 sm:p-12">
        <div className="mb-6 inline-flex items-center gap-4">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border ${known ? "border-green-500/30 bg-green-500/20 text-green-400" : "border-orange-500/30 bg-orange-500/20 text-orange-400"}`} aria-hidden="true">
            {known ? <CheckCircle className="h-6 w-6" /> : <Mail className="h-6 w-6" />}
          </div>
          <h2 id={`${id}-title`} className="text-3xl font-bold text-white md:text-4xl">
            {known ? t("alreadyOnList.title") : title ?? t("title")}
          </h2>
        </div>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-gray-300">
          {known ? t("alreadyOnList.subtitle") : description ?? t("description")}
        </p>

        <div role="status">
          {state === "done" && (
            <div className="mb-6 rounded-xl border border-green-500/50 bg-green-500/20 p-6">
              <p className="font-semibold text-green-400">{t("subscribed.label")}</p>
              <p className="text-sm text-gray-300">{t("subscribed.description")}</p>
            </div>
          )}
        </div>

        {(state === "idle" || state === "sending") && (
          <form onSubmit={subscribe} className="mx-auto mb-8 max-w-md" aria-label={t("form.ariaLabel")}>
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

        <p className="mb-4 text-sm text-gray-300">{t("social.followTitle")}</p>
        <div className="flex items-center justify-center gap-4">
          {SOCIAL.map(({ key, href, icon: Icon, tone }) => (
            <a
              key={key}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t(`social.${key}`)}
              className={`flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/60 transition-all duration-300 hover:scale-105 ${tone}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </a>
          ))}
        </div>
      </div>
    </section>
  )
}
