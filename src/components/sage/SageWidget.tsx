"use client"

import dynamic from "next/dynamic"
import { useRef, useState } from "react"
import { Sparkles } from "lucide-react"

// The panel brings the chat, the payment flow and the animation library. Most
// visitors never open it, so it loads on the first click.
const SagePanel = dynamic(() => import("./SagePanel").then((m) => m.SagePanel), { ssr: false })

export function SageWidget({ label }: { label: string }) {
  const [open, setOpen] = useState(false)
  // Once loaded, the panel stays mounted: closing it must not stop an answer.
  const [loaded, setLoaded] = useState(false)
  const launcher = useRef<HTMLButtonElement>(null)

  return (
    <>
      {/* 48px tap target. It stays in the page while the panel is open, so focus can return to it. It makes way for
          whatever a page has put into <KeepClear>, but the keyboard still reaches it. */}
      <button
        ref={launcher}
        type="button"
        onClick={() => {
          setLoaded(true)
          setOpen(true)
        }}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`fixed z-[60] bottom-4 right-4 md:bottom-6 md:right-6 flex items-center gap-2 px-4 h-12 rounded-full max-sm:w-12 max-sm:justify-center max-sm:px-0 bg-orange-500 text-black font-mono font-semibold uppercase tracking-wider text-sm shadow-lg shadow-orange-500/30 hover:bg-orange-400 hover:shadow-orange-400/40 active:scale-95 transition-[transform,opacity,background-color,box-shadow] [[data-keep-clear]_&:not(:focus-visible)]:pointer-events-none [[data-keep-clear]_&:not(:focus-visible)]:opacity-0 ${open ? "invisible scale-75 opacity-0" : ""}`}
      >
        <Sparkles className="size-5 sm:size-4" aria-hidden="true" />
        {/* On a phone the words would cover the text below. */}
        <span className="max-sm:sr-only">{label}</span>
      </button>
      {loaded && (
        <SagePanel
          open={open}
          onClose={() => {
            setOpen(false)
            // The launcher accepts focus again after it becomes visible.
            requestAnimationFrame(() => launcher.current?.focus())
          }}
        />
      )}
    </>
  )
}
