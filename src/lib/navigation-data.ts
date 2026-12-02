import { Blocks, BookOpen, Boxes, Braces, CircleDollarSign, Code2, Compass, FileCheck2, Layers3, Newspaper, Pickaxe } from "lucide-react"

export const mainNavItems = [
  { label: "start", href: "/start" },
  {
    label: "explore",
    children: [
      { label: "ecosystem", href: "/ecosystem", icon: Boxes },
      { label: "use", href: "/use", icon: CircleDollarSign },
      { label: "technology", href: "/technology", icon: Layers3 },
      { label: "mining", href: "/miners", icon: Pickaxe },
      { label: "learn", href: "/learn", icon: BookOpen },
      { label: "blog", href: "/blog", icon: Newspaper },
    ],
  },
  {
    label: "developers",
    children: [
      { label: "developerHub", href: "/developers", icon: Compass },
      { label: "playground", href: "/build/playground", icon: Code2 },
      { label: "tools", href: "/build/services", icon: Braces },
      { label: "agents", href: "/agent-economy", icon: Blocks },
      { label: "proofs", href: "/agent-economy/proofs", icon: FileCheck2 },
    ],
  },
  { label: "docs", href: "/docs" },
] as const

export function isNavigationPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(href + "/")
}
