"use client"

import { useState, useSyncExternalStore } from "react"
import { Link, usePathname } from "@/i18n/navigation"
import { getLocalizedMenuData, type MenuItem as MenuItemType } from "@/app/[locale]/docs/menuData"
import { openSiteSearch } from "@/lib/site-search/open"
import { Search } from "lucide-react"
import { useTranslations } from "next-intl"

function MenuItem({ item, pathname, level = 0 }: { item: MenuItemType, pathname: string, level?: number }) {
  const [open, setOpen] = useState(false)
  const hasChildren = !!item.items?.length
  const isActive = item.href && pathname === item.href;
  const shouldForceOpen =
    (item.href === "/docs/miners/Miner-Tooling" && pathname.startsWith(item.href + "/")) ||
    (hasChildren && item.items?.some((child: MenuItemType) => child.href && pathname === child.href));
  const baseClass = level === 0
    ? `font-medium text-base text-gray-200 hover:text-orange-400${isActive ? " text-orange-400" : ""}`
    : `font-normal text-sm text-gray-400 hover:text-orange-300${isActive ? " text-orange-300" : ""}`;
  const handleLinkClick = () => {
    if (hasChildren) setOpen(true);
  };
  return (
    <div className={`py-0.5 ${level > 0 ? "ml-4" : ""}`}> 
      <div
        className={`flex items-center justify-between select-none rounded px-2 transition-colors ${open || shouldForceOpen ? "bg-neutral-800" : ""} ${isActive ? "bg-neutral-800" : ""}`}
      >
        <div className="flex items-center gap-2 w-full">
          {item.href ? (
            <Link href={item.href} className={baseClass + " w-full block py-1 transition-colors"} onClick={handleLinkClick}>
              {item.title}
            </Link>
          ) : (
            <span className={baseClass + " w-full block py-1 transition-colors"}>{item.title}</span>
          )}
        </div>
        {hasChildren && (
          <button
            type="button" aria-label={item.title} aria-expanded={!!(open || shouldForceOpen)}
            className={`ml-2 transition-transform text-gray-400 ${(open || shouldForceOpen) ? "rotate-90" : ""}`}
            onClick={e => { e.stopPropagation(); setOpen(v => !v); }}
          >
            {">"}
          </button>
        )}
      </div>
      {hasChildren && (open || shouldForceOpen) && (
        <div className="mt-1">
          {item.items?.map((child: MenuItemType, idx: number) => (
            <MenuItem key={idx} item={child} level={level + 1} pathname={pathname} />
          ))}
        </div>
      )}
    </div>
  )
}

const sectionTabs = [
  { key: "Introduction", label: "Introduction", href: "/docs" },
  { key: "Ecosystem", label: "Ecosystem", href: "/docs/ecosystem" },
  { key: "Developers", label: "Developers", href: "/docs/developers" },
  { key: "Miners", label: "Miners", href: "/docs/miners" },
];

function getSectionKeyByPath(pathname: string) {
  if (pathname === "/docs" || pathname.startsWith("/docs/introduction")) return "Introduction";
  if (pathname.startsWith("/docs/ecosystem")) return "Ecosystem";
  if (pathname.startsWith("/docs/developers")) return "Developers";
  if (pathname.startsWith("/docs/miners")) return "Miners";
  return "Introduction";
}

// Next rewrites locale paths. Use the forwarded public path for SSR and hydration,
// then follow client-side navigation without leaving a previous section selected.
const subscribe = () => () => {};
export default function SidebarMenu({ initialPath }: { initialPath: string }) {
  const t = useTranslations()
  const menuData = getLocalizedMenuData(t)
  const clientPath = usePathname();
  const pathname = useSyncExternalStore(subscribe, () => clientPath || initialPath, () => initialPath);
  const openSection = getSectionKeyByPath(pathname);

  return (
    <aside className="w-full max-w-xs bg-neutral-900 text-white p-0 pt-6 rounded-none border-r border-neutral-800 h-full overflow-auto">
      {/* Search Section */}
      <div className="px-6 pb-4">
        <button
          type="button"
          onClick={openSiteSearch}
          className="flex w-full items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-800 px-3 py-2.5 text-left text-sm text-gray-300 transition-colors hover:border-orange-400"
        >
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <span className="flex-1">{t("search.placeholder")}</span>
          <kbd className="rounded border border-neutral-600 px-1.5 py-0.5 text-xs text-gray-400">⌘K</kbd>
        </button>
      </div>
      
      {/* 4 Big Section Buttons + Accordions */}
      <div className="flex flex-col gap-3 px-6 pt-2 pb-4 mb-4 bg-neutral-900 z-10">
        {sectionTabs.map(tab => {
          const section = menuData.find(s => s.id === tab.key);
          const isOpen = openSection === tab.key;
          return (
            <div key={tab.key}>
              <Link
                href={tab.href}
                aria-current={isOpen ? "location" : undefined}
                className={`block w-full px-5 py-3 rounded-lg text-base font-bold uppercase tracking-wider shadow-sm transition-colors duration-150 text-left ${
                  isOpen ? "bg-orange-400 text-black" : "bg-neutral-800 text-gray-300 hover:bg-orange-300 hover:text-black"
                }`}
              >
                {section?.title || tab.label}
              </Link>
              {/* Подменю — без тайтла раздела */}
              {isOpen && section && (
                <div className="pl-2 pt-2">
                  {section.items?.map((item: MenuItemType) => (
                    <MenuItem key={item.title} item={item} level={1} pathname={pathname} />
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
} 