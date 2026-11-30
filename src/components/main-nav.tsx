"use client"

import * as NavigationMenu from "@radix-ui/react-navigation-menu"
import { ChevronDown } from "lucide-react"
import { useTranslations } from "next-intl"
import { Link, usePathname } from "@/i18n/navigation"
import { isNavigationPath, mainNavItems } from "@/lib/navigation-data"
import { cn } from "@/lib/utils"

const topLink = "inline-flex min-h-11 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium leading-tight text-neutral-200 transition-colors hover:bg-white/[.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 xl:px-3"

export function MainNav() {
  const t = useTranslations("navigation.menu")
  const pathname = usePathname()

  return (
    <NavigationMenu.Root aria-label={t("navLabel")} className="relative hidden lg:block">
      <NavigationMenu.List className="flex items-center gap-1">
        {mainNavItems.map((item) => (
          <NavigationMenu.Item key={item.label} value={item.label} className="relative">
            {"children" in item ? (
              <>
                {/* Keep a section open while the pointer moves between its trigger and links. */}
                <NavigationMenu.Trigger
                  onPointerMove={event => event.preventDefault()}
                  onPointerLeave={event => event.preventDefault()}
                  className={cn(topLink, "group data-[state=open]:bg-orange-500/10 data-[state=open]:text-orange-300",
                    item.children.some((link) => isNavigationPath(pathname, link.href)) && "text-orange-300")}
                >
                  {t(item.label)}
                  <ChevronDown aria-hidden="true" className="size-3.5 opacity-70 transition-transform motion-reduce:transition-none group-data-[state=open]:rotate-180" />
                </NavigationMenu.Trigger>
                <NavigationMenu.Content onPointerLeave={event => event.preventDefault()} className="absolute left-0 top-full z-50 w-64 pt-2 xl:w-72">
                  <ul className="max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain rounded-xl border border-white/15 bg-neutral-950 p-1.5 shadow-2xl shadow-black/50">
                    {item.children.map(({ label, href, icon: Icon }) => (
                      <li key={href}>
                        <NavigationMenu.Link asChild active={pathname === href}>
                          <Link href={href} className="group/link flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium leading-snug text-neutral-100 hover:bg-white/[.07] focus-visible:bg-white/[.07] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-400 aria-[current=page]:text-orange-300">
                            <Icon aria-hidden="true" className="size-4 shrink-0 text-neutral-400 group-hover/link:text-orange-300 group-focus-visible/link:text-orange-300" />
                            {t(label)}
                          </Link>
                        </NavigationMenu.Link>
                      </li>
                    ))}
                  </ul>
                </NavigationMenu.Content>
              </>
            ) : (
              <NavigationMenu.Link asChild active={pathname === item.href}>
                <Link href={item.href} className={cn(topLink, isNavigationPath(pathname, item.href) && "text-orange-300")}>
                  {t(item.label)}
                </Link>
              </NavigationMenu.Link>
            )}
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>
    </NavigationMenu.Root>
  )
}
