"use client"

import { useState, useEffect } from "react"
import { useLocale, useTranslations } from "next-intl"
import { ergoProtocolFacts } from "@/lib/protocol-facts"
import { Activity, Blocks, Zap, TrendingUp, Coins, RefreshCw, ArrowRight } from "lucide-react"
import { Link } from "@/i18n/navigation"

interface ErgoV1Info {
  height: number
  maxTxGix: number
}

interface ErgoV0Info {
  supply: number
  hashRate: number
}

interface LiveStats {
  height: number
  txIndex: number
  hashRateTH: number
  supplyERG: number
  networkAgeDays: number
}

const LAUNCH_DATE = new Date(ergoProtocolFacts.launch.date)
const MAX_SUPPLY = ergoProtocolFacts.maximumSupply.value

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
  live,
}: {
  icon: React.ElementType
  label: string
  value: string
  sub?: string
  live?: boolean
}) {
  return (
    <div className="flex items-center gap-3 px-5 py-3 border-r border-white/10 last:border-r-0">
      <div className="p-1.5 rounded-md bg-orange-500/10 shrink-0">
        <Icon className="w-3.5 h-3.5 text-orange-400" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-white font-bold text-sm tabular-nums">{value}</span>
          {live && (
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse shrink-0" />
          )}
        </div>
        <div className="text-gray-400 text-xs leading-none mt-0.5">{label}</div>
        {sub && <div className="text-gray-400 text-xs leading-none mt-0.5">{sub}</div>}
      </div>
    </div>
  )
}

export function LiveNetworkStats() {
  const [stats, setStats] = useState<LiveStats | null>(null)
  const locale = useLocale()
  const t = useTranslations("hero.network")
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 2 })

  useEffect(() => {
    let active = true
    let request: AbortController | undefined
    let lastUpdated = 0

    async function refresh() {
      if (document.hidden || request) return
      if (Date.now() - lastUpdated > 45_000) setStats(null)
      request = new AbortController()
      const options = { cache: "no-store", signal: request.signal } as const
      const timeout = window.setTimeout(() => request?.abort(), 12_000)
      try {
        const [latest, network] = await Promise.all([
          fetch("https://api.ergoplatform.com/api/v1/info", options),
          fetch("https://api.ergoplatform.com/api/v0/info", options),
        ])
        if (!latest.ok || !network.ok) throw new Error("Network data unavailable")
        const [v1, v0]: [ErgoV1Info, ErgoV0Info] = await Promise.all([latest.json(), network.json()])
        if (![v1.height, v1.maxTxGix, v0.supply, v0.hashRate].every(n => Number.isFinite(n) && n >= 0)) {
          throw new Error("Invalid network metrics")
        }
        if (active) {
          lastUpdated = Date.now()
          setStats({
            height: v1.height, txIndex: v1.maxTxGix, hashRateTH: v0.hashRate / 1e12,
            supplyERG: v0.supply / 1e9,
            networkAgeDays: Math.floor((lastUpdated - LAUNCH_DATE.getTime()) / 86_400_000),
          })
        }
      } catch {
        if (active) setStats(null)
      } finally {
        window.clearTimeout(timeout)
        request = undefined
      }
    }
    void refresh()
    const interval = window.setInterval(refresh, 30_000)
    document.addEventListener("visibilitychange", refresh)
    return () => {
      active = false
      request?.abort()
      window.clearInterval(interval)
      document.removeEventListener("visibilitychange", refresh)
    }
  }, [])

  if (!stats) return null

  return (
    <div className="border-y border-white/10 bg-black/90">
        {/* Outer flex pins the Ergo Watch CTA to the right at all viewport
            widths and keeps it OUTSIDE the horizontally scrollable stat
            strip. Previously the CTA sat inside the scroll container as
            the last child — on touch devices the swipe to reach it was
            captured as a scroll gesture instead of a tap, and on desktop
            the link could fall into the overflow clip zone making the
            click land on the container, not the anchor. */}
        <div className="container mx-auto px-4">
          <div className="flex items-stretch gap-2">
            <div tabIndex={0} className="flex items-center overflow-x-auto scrollbar-hide flex-1 min-w-0">
              {/* Live indicator */}
              <div className="flex items-center gap-2 px-4 py-3 border-r border-white/10 shrink-0">
                <Activity className="w-3.5 h-3.5 text-green-400" />
                <span className="text-green-400 text-xs font-medium uppercase tracking-wider">{t("live")}</span>
              </div>

              <StatCard
                icon={Blocks}
                label={t("height")}
                value={stats.height.toLocaleString(locale)}
                live
              />
              <StatCard
                icon={TrendingUp}
                label={t("txIndex")}
                value={stats.txIndex.toLocaleString(locale)}
              />
              <StatCard
                icon={Zap}
                label={t("hash")}
                value={`${stats.hashRateTH.toLocaleString(locale, { maximumSignificantDigits: 3 })} TH/s`}
              />
              <StatCard
                icon={Coins}
                label={t("supply")}
                value={`${compact.format(stats.supplyERG)} ERG`}
                sub={t("max", { supply: compact.format(MAX_SUPPLY) })}
              />
              <StatCard
                icon={RefreshCw}
                label={t("age")}
                value={t("days", { days: stats.networkAgeDays.toLocaleString(locale) })}
                sub={t("since")}
              />
            </div>

            {/* Pinned CTA — never inside the scroll container.
                Reliability fixes layered in:
                - min-h-[44px] meets the iOS HIG tap-target minimum.
                - touch-action: manipulation kills the 300ms double-tap
                  zoom delay so the tap registers immediately.
                - translateZ(0) forces its own compositing layer; without
                  it the parent's backdrop-blur-sm has a known WebKit bug
                  that swallows pointer events on grandchildren.
                - relative + z-10 puts it above any framer-motion ghosts
                  from the parent's enter animation. */}
            <Link
              href="/ergo-watch"
              aria-label="Open the Ergo Watch live network metrics dashboard"
              style={{ touchAction: "manipulation", transform: "translateZ(0)" }}
              className="relative z-10 flex shrink-0 items-center gap-2 self-stretch min-h-[44px] px-4 py-3 text-xs font-mono uppercase tracking-wider text-orange-400 border-l border-white/10 hover:text-orange-300 hover:bg-orange-500/10 active:bg-orange-500/20 focus-visible:outline-2 focus-visible:outline-orange-400 focus-visible:outline-offset-2 transition-colors"
            >
              <span>Ergo Watch</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
    </div>
  )
}
