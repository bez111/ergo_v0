"use client"

import { useState } from "react"
import { Menu, Wallet } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { isNavigationPath, mainNavItems } from "@/lib/navigation-data"
import { cn } from "@/lib/utils"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

const row = "flex min-h-12 w-full items-center rounded-md px-3 py-3 text-left text-lg font-medium leading-snug text-neutral-100 focus-visible:outline-2 focus-visible:outline-orange-400"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const t = useTranslations("navigation")
  const close = () => setOpen(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="size-11 lg:hidden" aria-label={t("menu.toggle")}>
          <Menu className="size-6" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" closeLabel={t("menu.close")} aria-describedby={undefined}
        className="flex h-dvh max-h-dvh w-[min(92vw,24rem)] flex-col gap-0 overflow-hidden border-l border-white/15 bg-neutral-950 p-0 text-white"
      >
        <div className="border-b border-white/10 px-6 pb-4 pt-[calc(1.25rem+env(safe-area-inset-top))]">
          <SheetTitle className="sr-only">{t("menu.navLabel")}</SheetTitle>
          <Link href="/" aria-label={t("menu.home")} onClick={close} className="text-xl font-bold tracking-tight text-orange-400">ERGO</Link>
        </div>
        <nav aria-label={t("menu.navLabel")} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
          <Accordion type="single" collapsible>
            {mainNavItems.map(item => "children" in item ? (
              <AccordionItem key={item.label} value={item.label} className="border-white/10">
                <AccordionTrigger className={cn(row, "hover:no-underline data-[state=open]:text-orange-300",
                  item.children.some(link => isNavigationPath(pathname, link.href)) && "text-orange-300")}>
                  <span>{t("menu." + item.label)}</span>
                </AccordionTrigger>
                <AccordionContent className="pb-2">
                  {item.children.map(({ label, href, icon: Icon }) => (
                    <Link key={href} href={href} onClick={close} aria-current={pathname === href ? "page" : undefined}
                      className="flex min-h-11 items-center gap-3 rounded-lg px-4 py-2 text-sm text-neutral-300 hover:bg-white/[.07] hover:text-white focus-visible:outline-2 focus-visible:outline-orange-400 aria-[current=page]:text-orange-300">
                      <Icon className="size-4 shrink-0 text-neutral-400" aria-hidden="true" />
                      <span>{t("menu." + label)}</span>
                    </Link>
                  ))}
                </AccordionContent>
              </AccordionItem>
            ) : (
              <div key={item.label} className="border-b border-white/10">
                <Link href={item.href} onClick={close} aria-current={pathname === item.href ? "page" : undefined}
                  className={cn(row, isNavigationPath(pathname, item.href) && "text-orange-300")}>{t("menu." + item.label)}</Link>
              </div>
            ))}
          </Accordion>
        </nav>
        <div className="border-t border-white/10 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Link href="/wallet" onClick={close} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-orange-400 px-4 py-2 font-semibold text-black hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300">
            <Wallet className="size-4" aria-hidden="true" /><span>{t("getWallet")}</span>
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  )
}
