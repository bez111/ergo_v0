import { BookOpen, Braces, Code2, Compass, FileCode2, Globe, Newspaper, Terminal, type LucideIcon } from "lucide-react"

interface NavigationLink {
  label: string
  href: string
  /** The page exists in English only. */
  english?: true
  /** The pages below this address have menu items of their own. */
  exact?: true
}

interface NavigationGroup {
  label: string
  children: (NavigationLink & { icon: LucideIcon })[]
}

export const mainNavItems: (NavigationLink | NavigationGroup)[] = [
  { label: "how", href: "/agent-economy", exact: true },
  {
    label: "build",
    children: [
      { label: "quickstart", href: "/build/quickstart", icon: Terminal },
      { label: "playground", href: "/build/playground", icon: Code2 },
      { label: "patterns", href: "/patterns", icon: FileCode2 },
      { label: "tools", href: "/build/services", icon: Braces },
      { label: "docs", href: "/docs", icon: BookOpen, english: true },
    ],
  },
  { label: "compare", href: "/agent-economy/vs", english: true },
  { label: "projects", href: "/agent-economy/projects", english: true },
  { label: "status", href: "/agent-economy/status", english: true },
  {
    label: "more",
    children: [
      { label: "blog", href: "/blog", icon: Newspaper },
      { label: "guides", href: "/start", icon: Compass },
      { label: "mainSite", href: "https://ergoplatform.org/", icon: Globe },
      { label: "ergoDocs", href: "https://docs.ergoplatform.com/", icon: BookOpen, english: true },
    ],
  },
]

export const isExternal = (href: string) => href.startsWith("https:")

export function isNavigationPath(pathname: string, { href, exact }: Pick<NavigationLink, "href" | "exact">) {
  return pathname === href || (!exact && pathname.startsWith(href + "/"))
}
