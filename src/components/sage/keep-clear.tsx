"use client"

import { useEffect, useRef, type ReactNode } from "react"

let inTheWay = 0

function count(change: 1 | -1) {
  inTheWay += change
  document.documentElement.toggleAttribute("data-keep-clear", inTheWay > 0)
}

/**
 * Something that the round button of the assistant must not cover, such as the main actions of a page. While it
 * stands at the bottom of the screen, the button cannot be seen or pressed (see SageWidget).
 */
export function KeepClear({ children, className }: { children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let covered = false
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === covered) return
      covered = entry.isIntersecting
      count(covered ? 1 : -1)
    }, { rootMargin: "-86% 0px 0px 0px" })
    observer.observe(box.current!)
    return () => {
      observer.disconnect()
      if (covered) count(-1)
    }
  }, [])

  return <div ref={box} className={className}>{children}</div>
}
