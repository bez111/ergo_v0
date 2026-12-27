"use client"

import { useState } from "react"
import { Calculator,Info } from "lucide-react"

const BLOCKS_PER_DAY = 720

const fields = [
  { name: "hashrate", label: "My Hashrate (MH/s)" },
  { name: "power", label: "Power Consumption (W)" },
  { name: "cost", label: "Power Cost (USD/kWh)" },
  { name: "network", label: "Network Hashrate (TH/s)" },
  { name: "reward", label: "Block Reward (ERG)" },
] as const

type Values = Record<(typeof fields)[number]["name"], string>

/** The ERG price that pays for the electricity of the rig. */
function breakEvenPrice(values: Values) {
  const read = (name: keyof Values) => Number(values[name].replace(",", "."))
  const ergPerDay = (read("hashrate") / (read("network") * 1_000_000)) * BLOCKS_PER_DAY * read("reward")
  const price = ((read("power") * 24) / 1000) * read("cost") / ergPerDay
  return Number.isFinite(price) && price >= 0 ? `$${price.toFixed(2)}` : "—"
}

export function MiningCalculator({ networkHashrate, blockReward }: { networkHashrate: number; blockReward: number }) {
  const [values, setValues] = useState<Values>({
    hashrate: "160",
    power: "130",
    cost: "0.10",
    network: String(networkHashrate),
    reward: String(blockReward),
  })

  return (
    <div className="mb-8 rounded-xl border border-indigo-400/20 bg-indigo-400/10 p-6">
      <h2 className="mb-4 flex items-center gap-2 text-2xl font-bold">
        <Calculator className="w-6 h-6 text-indigo-400" /> Mining Profitability Calculator
      </h2>
      <p className="mb-6 text-sm text-gray-400">
        Calculate your breakeven ERG price based on your mining setup and electricity costs.
      </p>

      <div className="mb-6 grid gap-x-6 gap-y-4 md:grid-cols-2">
        {fields.map(({ name, label }) => (
          <label key={name} className="block text-sm font-semibold text-gray-300">
            {label}
            <input
              type="text"
              inputMode="decimal"
              value={values[name]}
              onChange={(event) => setValues({ ...values, [name]: event.target.value })}
              className="mt-2 w-full rounded-lg border border-gray-700 bg-black/50 px-4 py-2 font-normal text-white transition-colors focus:border-indigo-400 focus:outline-none"
            />
          </label>
        ))}
        <div className="rounded-lg border border-indigo-400/30 bg-indigo-500/20 p-4" aria-live="polite">
          <p className="mb-1 text-sm text-gray-300">Minimum ERG Price for Breakeven:</p>
          <p className="text-3xl font-bold text-indigo-300">{breakEvenPrice(values)}</p>
        </div>
      </div>

      <p className="flex items-center gap-2 text-xs text-gray-400">
        <Info className="w-3 h-3 shrink-0" /> Assumes an average of {BLOCKS_PER_DAY} blocks per day. Check the network hashrate on Mining Pool Stats, it changes every day.
      </p>
    </div>
  )
}
