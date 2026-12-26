"use client"

import { Suspense, useEffect, useState, type ComponentProps } from "react"
import { useSearchParams } from "next/navigation"
import { Tabs } from "@/components/ui/tabs"

/** Tabs that open the panel named in the address: /docs/introduction/nipopows?tab=sidechains#details */
export function UrlTabs({ defaultValue, children, ...props }: Omit<ComponentProps<typeof Tabs>, "value" | "onValueChange">) {
  const [value, setValue] = useState(defaultValue)

  return (
    <Tabs value={value} onValueChange={setValue} {...props}>
      {/* Only this part waits for the address, so the panels stay in the server HTML. */}
      <Suspense fallback={null}>
        <TabFromAddress onChange={setValue} />
      </Suspense>
      {children}
    </Tabs>
  )
}

function TabFromAddress({ onChange }: { onChange: (tab: string) => void }) {
  const tab = useSearchParams().get("tab")

  useEffect(() => {
    if (!tab) return
    onChange(tab)
    // The target was hidden when the browser looked for it.
    const target = window.location.hash.slice(1)
    if (target) requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView())
  }, [tab, onChange])

  return null
}
