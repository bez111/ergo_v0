"use client"

import { type MouseEvent, useEffect, useMemo, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import { ArrowRight, Download, Plus, RefreshCw, Star, ZoomIn, ZoomOut } from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Link } from "@/i18n/navigation"

export interface MapProject {
  slug: string
  name: string
  category: string
}

const COLORS = {
  DEFI: "#FF7A18",
  INFRASTRUCTURE: "#16B1FF",
  ORACLES: "#7C4DFF",
  PRIVACY: "#22C55E",
  WALLETS: "#38BDF8",
  DAO: "#A3E635",
  TOOLS: "#F43F5E",
}
type Category = keyof typeof COLORS
const CATEGORIES = Object.keys(COLORS) as Category[]
const FEATURED = new Set(["rosen-bridge", "nautilus-wallet", "sigmausd"])

const WIDTH = 1600
const HEIGHT = 1100
const HOME = { x: 0, y: 0, scale: 1 }
const TOOLBAR = "border-neutral-700 text-neutral-200 hover:bg-neutral-900/60"

interface Node extends MapProject {
  category: Category
  x: number
  y: number
  groupX: number
  groupY: number
  /** The name stands on the outer side of the group. */
  nameOnLeft: boolean
}

/** The groups stand in a ring, the projects of a group around its name. */
function layOut(projects: MapProject[]): { groups: { category: Category; x: number; y: number }[]; nodes: Node[] } {
  const groups = CATEGORIES.map((category, i) => {
    const angle = (i / CATEGORIES.length) * Math.PI * 2 - Math.PI / 2
    return { category, x: WIDTH / 2 + 520 * Math.cos(angle), y: HEIGHT / 2 + 330 * Math.sin(angle) }
  })
  const nodes = groups.flatMap(({ category, x, y }) => {
    const members = projects.filter((project) => project.category === category)
    const distance = members.length > 6 ? 160 : 125
    return members.map((project, i) => {
      const angle = ((i + 0.5) / members.length) * Math.PI * 2 - Math.PI / 2
      return {
        ...project,
        category,
        x: x + distance * Math.cos(angle),
        y: y + distance * Math.sin(angle),
        groupX: x,
        groupY: y,
        nameOnLeft: Math.cos(angle) < -0.01,
      }
    })
  })
  return { groups, nodes }
}

/** Letters of Chinese, Japanese and Korean are about twice as wide. */
const textWidth = (text: string) => [...text].reduce((width, letter) => width + (letter > "\u2E80" ? 20 : 11.5), 28)

const lookAt = (x: number, y: number, scale: number) => ({ scale, x: WIDTH / 2 - x * scale, y: HEIGHT / 2 - y * scale })

function save(name: string, href: string) {
  const link = document.createElement("a")
  link.href = href
  link.download = name
  link.click()
}

export default function MapClient({ projects }: { projects: MapProject[] }) {
  const t = useTranslations("mapClient")
  const labels = useTranslations("interfaceLabels")
  const categoryNames = useTranslations("ecosystem.filters")
  const nameOf = (category: Category) => categoryNames(category.toLowerCase() as "defi")

  const [query, setQuery] = useState("")
  const [categories, setCategories] = useState<Category[]>(CATEGORIES)
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [view, setView] = useState(HOME)
  const [open, setOpen] = useState<string | null>(null)
  const closing = useRef(0)
  const svgRef = useRef<SVGSVGElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const drag = useRef({ x: 0, y: 0, moved: false })

  const { groups, nodes } = useMemo(() => layOut(projects), [projects])
  const fits = (node: Node, text: string) =>
    categories.includes(node.category) &&
    (!featuredOnly || FEATURED.has(node.slug)) &&
    node.name.toLowerCase().includes(text.trim().toLowerCase())
  const visible = nodes.filter((node) => fits(node, query))
  const opened = visible.find((node) => node.slug === open)

  function search(text: string) {
    const first = text.trim() ? nodes.find((node) => fits(node, text)) : undefined
    setQuery(text)
    setView(first ? lookAt(first.x, first.y, 1.4) : HOME)
  }

  function zoom(step: number) {
    setView((now) => {
      const scale = Math.min(2, Math.max(0.5, now.scale + step))
      const ratio = scale / now.scale
      return { scale, x: WIDTH / 2 - (WIDTH / 2 - now.x) * ratio, y: HEIGHT / 2 - (HEIGHT / 2 - now.y) * ratio }
    })
  }

  // The wheel scrolls the page. With Ctrl or Cmd, and with a pinch on a touchpad, it zooms the map.
  useEffect(() => {
    const area = areaRef.current
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return
      event.preventDefault()
      zoom(event.deltaY > 0 ? -0.08 : 0.08)
    }
    area?.addEventListener("wheel", onWheel, { passive: false })
    return () => area?.removeEventListener("wheel", onWheel)
  }, [])

  function show(slug: string) {
    window.clearTimeout(closing.current)
    setOpen(slug)
  }

  /** A short delay, so that the pointer can move from the dot to the card. */
  function hideSoon() {
    window.clearTimeout(closing.current)
    closing.current = window.setTimeout(() => setOpen(null), 150)
  }

  function onMouseMove(event: MouseEvent) {
    if (event.buttons !== 1) return
    const pixelsPerUnit = svgRef.current?.getScreenCTM()?.a || 1
    const { movementX, movementY } = event
    if (Math.hypot(event.clientX - drag.current.x, event.clientY - drag.current.y) > 4) drag.current.moved = true
    setView((now) => ({ ...now, x: now.x + movementX / pixelsPerUnit, y: now.y + movementY / pixelsPerUnit }))
  }

  function picture(): string {
    const copy = svgRef.current!.cloneNode(true) as SVGSVGElement
    copy.setAttribute("width", String(WIDTH))
    copy.setAttribute("height", String(HEIGHT))
    const background = document.createElementNS("http://www.w3.org/2000/svg", "rect")
    background.setAttribute("width", "100%")
    background.setAttribute("height", "100%")
    copy.prepend(background)
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
  }

  function savePng() {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = WIDTH
      canvas.height = HEIGHT
      canvas.getContext("2d")!.drawImage(image, 0, 0, WIDTH, HEIGHT)
      save("ergo-ecosystem-map.png", canvas.toDataURL("image/png"))
    }
    image.src = picture()
  }

  const facts = [
    [projects.length, t("hero.projects")],
    [CATEGORIES.length, t("hero.categories")],
    [projects.filter((project) => FEATURED.has(project.slug)).length, t("hero.trending")],
  ]

  return (
    <BackgroundWrapper>
      <div className="container mx-auto px-4 py-16">
        <div className="relative z-10 mx-auto max-w-7xl pb-16 pt-28">
          <div className="grid items-center gap-6 py-6 lg:grid-cols-2 lg:gap-10">
            <div>
              <h1 className="mb-4 text-3xl font-bold text-white sm:text-4xl md:text-5xl lg:text-6xl">{t("hero.title")}</h1>
              <p className="mb-6 max-w-2xl text-base text-neutral-300 sm:text-lg md:text-xl">{t("hero.subtitle")}</p>
              <div className="flex flex-wrap gap-3">
                {facts.map(([count, label]) => (
                  <div key={label} className="rounded-lg border border-neutral-700 bg-neutral-900/50 px-4 py-2 text-neutral-300">
                    <span className="mr-1 font-semibold text-white">{count}</span>{label}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
              <Button asChild className="bg-orange-500 text-black hover:bg-orange-600">
                <Link href="/ecosystem">{t("buttons.browseEcosystem")}</Link>
              </Button>
              <Button asChild variant="outline" className={TOOLBAR}>
                <a href="mailto:contact@ergoplatform.org?subject=Ergo%20ecosystem%20project%20submission">
                  <Plus className="mr-2 size-4" aria-hidden="true" /> {t("buttons.suggestProject")}
                </a>
              </Button>
            </div>
          </div>

          <div className="mb-4 flex flex-col gap-3 md:flex-row">
            <Input
              type="search"
              aria-label={t("controls.searchPlaceholder")}
              placeholder={t("controls.searchPlaceholder")}
              value={query}
              onChange={(event) => search(event.target.value)}
              className="h-11 flex-1 border-neutral-700 bg-neutral-900/80"
            />
            <div className="flex gap-2">
              <div className="hidden gap-2 md:flex">
                <Button variant="outline" aria-label={labels("zoomIn")} onClick={() => zoom(0.15)} className={TOOLBAR}><ZoomIn className="size-4" /></Button>
                <Button variant="outline" aria-label={labels("zoomOut")} onClick={() => zoom(-0.15)} className={TOOLBAR}><ZoomOut className="size-4" /></Button>
                <Button variant="outline" aria-label={labels("reset")} onClick={() => setView(HOME)} className={TOOLBAR}><RefreshCw className="size-4" /></Button>
              </div>
              <Button
                variant="outline"
                aria-pressed={featuredOnly}
                onClick={() => setFeaturedOnly((now) => !now)}
                className={featuredOnly ? "border-orange-500/50 text-orange-400 hover:bg-neutral-900/60" : TOOLBAR}
              >
                <Star className="mr-1 size-4" aria-hidden="true" /> {t("controls.trendingLabel")}
              </Button>
              <div className="hidden gap-2 md:flex">
                <Button variant="outline" onClick={savePng} className={TOOLBAR}><Download className="mr-1 size-4" aria-hidden="true" /> PNG</Button>
                <Button variant="outline" onClick={() => save("ergo-ecosystem-map.svg", picture())} className={TOOLBAR}><Download className="mr-1 size-4" aria-hidden="true" /> SVG</Button>
              </div>
            </div>
          </div>

          <div className="mb-3 hidden flex-wrap items-center gap-1 border-b border-neutral-800/60 pb-3 text-xs text-neutral-400 md:flex">
            <span className="mr-1">{t("navigation.jumpTo")}</span>
            {groups.map(({ category, x, y }) => (
              <button
                key={category}
                type="button"
                onClick={() => setView(lookAt(x, y, 1.5))}
                className="rounded border border-neutral-700 px-3 py-1 font-medium text-neutral-300 transition-colors hover:bg-neutral-900/70"
              >
                {nameOf(category)}
              </button>
            ))}
          </div>

          <div className="mb-8 flex flex-wrap items-center gap-2">
            <span className="mr-2 text-sm font-semibold text-neutral-400">{t("navigation.filterByCategory")}</span>
            {CATEGORIES.map((category) => {
              const active = categories.includes(category)
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCategories((now) => (active ? now.filter((item) => item !== category) : [...now, category]))}
                  className={`rounded-full border px-4 py-2 font-semibold transition-colors ${active ? "border-orange-500/60 bg-orange-500/10 text-orange-400" : "border-neutral-700 text-neutral-300 hover:bg-neutral-900/60"}`}
                  style={{ boxShadow: active ? `0 0 0 2px ${COLORS[category]}33` : undefined }}
                >
                  {nameOf(category)}
                </button>
              )
            })}
            {categories.length < CATEGORIES.length && (
              <Button variant="outline" onClick={() => setCategories(CATEGORIES)} className="border-orange-500/40 text-orange-400 hover:bg-orange-500/10">
                {t("navigation.clear")}
              </Button>
            )}
          </div>

          {!visible.length && <p className="py-12 text-center text-neutral-400">{t("map.noProjectsFound")}</p>}

          {/* A phone has no room for the picture and its names: it gets the same projects as lists. */}
          <div className="space-y-6 md:hidden">
            {CATEGORIES.map((category) => {
              const members = visible.filter((node) => node.category === category)
              return members.length > 0 && (
                <section key={category}>
                  <h2 className="mb-3 flex items-center gap-2 font-semibold text-neutral-200">
                    <span className="size-3 rounded-full" style={{ backgroundColor: COLORS[category] }} />
                    {nameOf(category)}
                  </h2>
                  <ul className="flex flex-wrap gap-2">
                    {members.map((node) => (
                      <li key={node.slug}>
                        <Link href={`/ecosystem/${node.slug}`} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-900/70 px-4 text-white">
                          {FEATURED.has(node.slug) && <Star className="size-3.5 text-orange-400" aria-hidden="true" />}
                          {node.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>

          <div className="hidden md:block">
            <Card className="rounded-xl border-neutral-800 bg-black">
              <CardContent className="p-2">
                <div
                  ref={areaRef}
                  className="relative h-[600px] cursor-grab select-none overflow-hidden rounded-lg bg-black active:cursor-grabbing lg:h-[760px]"
                  onMouseDown={(event) => { drag.current = { x: event.clientX, y: event.clientY, moved: false } }}
                  onMouseMove={onMouseMove}
                  onDragStart={(event) => event.preventDefault()}
                  onClickCapture={(event) => {
                    // Letting go of the map over a project is not a click on it.
                    if (drag.current.moved) event.preventDefault()
                  }}
                >
                  <svg ref={svgRef} width="100%" height="100%" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} fontFamily="Inter, system-ui, sans-serif">
                    <g transform={`translate(${view.x},${view.y}) scale(${view.scale})`}>
                      {visible.map((node) => (
                        <line key={node.slug} x1={node.groupX} y1={node.groupY} x2={node.x} y2={node.y} stroke={COLORS[node.category]} strokeOpacity={0.35} />
                      ))}
                      {groups.filter(({ category }) => categories.includes(category)).map(({ category, x, y }) => {
                        const width = textWidth(nameOf(category))
                        return (
                          <g key={category}>
                            <rect x={x - width / 2} y={y - 20} width={width} height={40} rx={20} fill="#0a0a0a" stroke={COLORS[category]} strokeOpacity={0.7} strokeWidth={2} />
                            <text x={x} y={y + 7} textAnchor="middle" fontSize={19} fill="#D4D4D4">{nameOf(category)}</text>
                          </g>
                        )
                      })}
                      {visible.map((node) => {
                        const featured = FEATURED.has(node.slug)
                        return (
                          <Link
                            key={node.slug}
                            href={`/ecosystem/${node.slug}`}
                            aria-label={node.name}
                            onMouseEnter={() => show(node.slug)}
                            onMouseLeave={hideSoon}
                            onFocus={() => show(node.slug)}
                            onBlur={hideSoon}
                            onClick={(event) => {
                              // Without a mouse the first tap shows the card and the second one opens the project.
                              if (open !== node.slug && window.matchMedia("(hover: none)").matches) {
                                event.preventDefault()
                                show(node.slug)
                              }
                            }}
                          >
                            {featured && <circle cx={node.x} cy={node.y} r={18} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={2} />}
                            <circle cx={node.x} cy={node.y} r={featured ? 14 : 12} fill={COLORS[node.category]} />
                            <text x={node.x + (node.nameOnLeft ? -24 : 24)} y={node.y + 7} textAnchor={node.nameOnLeft ? "end" : "start"} fontSize={20} fill={open === node.slug ? "#FB923C" : "#E5E7EB"}>
                              {node.name}
                            </text>
                          </Link>
                        )
                      })}
                      {/* Drawn last, so that it covers its neighbours, and below the name that it belongs to. */}
                      {opened && (
                        <foreignObject
                          x={opened.nameOnLeft ? opened.x - 290 : opened.x + 14}
                          y={opened.y > HEIGHT - 150 ? opened.y - 122 : opened.y + 18}
                          width={280}
                          height={104}
                          onMouseEnter={() => show(opened.slug)}
                          onMouseLeave={hideSoon}
                        >
                          <Link href={`/ecosystem/${opened.slug}`} tabIndex={-1} className="block rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-3 text-[18px] leading-snug shadow-xl">
                            <span className="block text-neutral-300">{nameOf(opened.category)}</span>
                            <span className="mt-1 inline-flex items-center gap-1 text-orange-400 underline">
                              {t("map.open")} <ArrowRight className="size-4" aria-hidden="true" />
                            </span>
                          </Link>
                        </foreignObject>
                      )}
                    </g>
                  </svg>
                </div>
              </CardContent>
            </Card>

            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-neutral-400">
              <span>{t("legend")}</span>
              {CATEGORIES.map((category) => (
                <span key={category} className="inline-flex items-center gap-2">
                  <span className="size-3 rounded-full" style={{ backgroundColor: COLORS[category] }} />
                  {nameOf(category)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </BackgroundWrapper>
  )
}
