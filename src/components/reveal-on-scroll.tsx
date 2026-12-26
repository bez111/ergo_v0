"use client"

import { useEffect } from "react"
import { usePathname } from "next/navigation"

/**
 * Elements marked with `data-reveal` slide in when the reader scrolls to them.
 * They are part of the page from the start: without JavaScript, or with reduced motion, nothing is hidden.
 */
export function RevealOnScroll() {
  const path = usePathname()

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined
    const below = [...document.querySelectorAll<HTMLElement>("[data-reveal]")]
      .filter((element) => element.getBoundingClientRect().top > window.innerHeight)
    const show = (element: Element) => element.setAttribute("data-reveal", "true")
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue
        show(target)
        observer.unobserve(target)
      }
    })
    for (const element of below) {
      element.setAttribute("data-reveal", "waiting")
      observer.observe(element)
    }
    return () => {
      observer.disconnect()
      below.forEach(show)
    }
  }, [path])

  return null
}
