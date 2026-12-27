import { getTranslations } from "next-intl/server"
import SidebarMenu from "@/components/SidebarMenu"
import { getLocalizedMenuData } from "./menuData"

/** Documentation exists in English only, whatever language the rest of the site is in. */
export default async function DocsLayout({ children }: { children: React.ReactNode }) {
  const menu = getLocalizedMenuData(await getTranslations({ locale: "en" }))
  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto grid min-w-0 gap-8 px-4 pb-12 pt-24 lg:grid-cols-[280px_minmax(0,1fr)]">
        <SidebarMenu menu={menu} />
        <div lang="en" className="prose prose-invert prose-lg w-full min-w-0 max-w-full underline-offset-2 prose-headings:font-bold prose-headings:text-white prose-a:text-orange-400 lg:max-w-3xl [&_li_a]:underline [&_p_a]:underline">
          {children}
        </div>
      </div>
    </div>
  )
}
