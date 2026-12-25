"use client"

import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { MainNav } from "@/components/main-nav"
import { MobileNav } from "@/components/mobile-nav"
import { Search, Wallet } from "lucide-react"
import { useState, useEffect } from "react"
import { useTranslations } from "next-intl"
import dynamic from "next/dynamic"
import { OPEN_SITE_SEARCH } from "@/lib/site-search/open"
import LanguageSwitcher from "./language-switcher"

const SiteSearchDialog = dynamic(() => import("./search/SiteSearchDialog"), { ssr: false })

export function Header() {
  const t = useTranslations("navigation")
  const [scrolled, setScrolled] = useState(false)
  const [glitchActive, setGlitchActive] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    // Random glitch effect
    const glitchInterval = setInterval(() => {
      if (Math.random() > 0.7) {
        setGlitchActive(true)
        setTimeout(() => setGlitchActive(false), 200)
      }
    }, 3000)

    return () => clearInterval(glitchInterval)
  }, [])

  // Cmd+K / Ctrl+K, or a request from another component, opens search
  useEffect(() => {
    const open = () => setSearchOpen(true)
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        open()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener(OPEN_SITE_SEARCH, open)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener(OPEN_SITE_SEARCH, open)
    }
  }, [])

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 w-full border-b border-primary/20 backdrop-blur transition-all duration-300",
          scrolled ? "bg-black/80" : "bg-transparent",
        )}
      >
        <div className="container flex h-16 items-center justify-between px-2 min-[360px]:px-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4 lg:gap-6">
            <Link href="/" aria-label={t("menu.home")} className="flex shrink-0 items-center space-x-2 md:space-x-3">
              <svg
                width="28"
                height="25"
                viewBox="0 0 100 90"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
                className={cn(
                  "transition-all duration-300 md:w-[36px] md:h-[32px]",
                  glitchActive && "ergo-glitch",
                )}
              >
                <polygon points="27.5,6.0289 72.5,6.0289 95,45 72.5,83.9711 27.5,83.9711 5,45"
                         fill="none" stroke="#F97316" strokeWidth="6" strokeLinejoin="miter"/>
                <path d="M62.2899 55.8772V61.8823H40.456V55.8772H62.2899ZM61.7853 27.5671V33.6059H41.2298V27.5671H61.7853ZM55.8306 44.5397V44.8929L43.4838 61.8823H37.6805V58.3499L48.0928 44.7247L37.6805 31.1332V27.5671H43.4838L55.8306 44.5397Z"
                      fill="#F97316"/>
              </svg>
              <span
                className={cn(
                  "font-bold text-lg text-primary transition-all duration-300 xl:text-xl",
                  glitchActive && "ergo-glitch",
                )}
              >
                ERGO
              </span>
            </Link>

            <MainNav />
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("searchAriaLabel") || "Search"}
              className="text-white hover:text-primary hover:bg-primary/10"
              onClick={() => setSearchOpen(true)}
            >
              <Search className="h-5 w-5" />
            </Button>

            <Link href="/wallet" className="hidden min-h-11 items-center gap-2 rounded-md border border-orange-500/65 px-3 text-sm font-semibold text-orange-300 hover:bg-orange-500/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 md:inline-flex">
              <Wallet className="h-4 w-4" aria-hidden="true" />
              <span>{t("getWallet")}</span>
            </Link>

            <LanguageSwitcher />
            
            <MobileNav />
          </div>
        </div>

        {/* Scanline effect */}
        {/* With rgba(0,0,0,0.2) this scanline not visible */}
        {/* <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.2)_50%,transparent_100%)] bg-size-[100%_4px] animate-scanline pointer-events-none"></div> */}
      </header>
      {searchOpen && <SiteSearchDialog onClose={() => setSearchOpen(false)} />}
    </>
  )
}
