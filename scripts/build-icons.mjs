#!/usr/bin/env node
/**
 * Regenerates every brand-icon asset from a single SVG source so we never
 * end up with the "letter E in a circle" placeholder again.
 *
 * Outputs (from public/icon.svg):
 *   public/favicon.ico                — multi-size 16/32/48 ICO (handcrafted header,
 *                                       PNG payloads from sharp). Browsers like Firefox
 *                                       expect a real ICO at this URL.
 *   public/favicon-16.png / 32.png / 48.png — explicit-size fallbacks.
 *   public/apple-touch-icon.png       — 180x180 (iOS home screen, also used by
 *                                       WhatsApp / Telegram as a fallback share image).
 *   public/icon-192x192.png / 512x512 — PWA / manifest, transparent.
 *   public/icon-maskable-512x512.png  — PWA / manifest, with room for the mask that
 *                                       Android cuts out of the icon.
 *   src/app/icon.png                  — Next.js convention 192x192.
 *   src/app/apple-icon.png            — Next.js convention 180x180.
 *   public/og-image.png, public/og/*.jpg — 1200x630 preview pictures for links (Open Graph,
 *                                       Twitter): pages about agents from public/og-image.svg,
 *                                       general pages from public/og/general.svg.
 *
 * Run `npm run icons` after editing one of the three SVG files and
 * commit the result. It is not part of the build.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, "..")
const PUBLIC = join(ROOT, "public")
const APP = join(ROOT, "src", "app")

const ICON_SVG = join(PUBLIC, "icon.svg")

async function ensureDir(p) {
  await mkdir(p, { recursive: true })
}

/**
 * Render the icon SVG at `size` square, on a transparent background, into a PNG buffer.
 */
async function renderIcon(size) {
  const svg = await readFile(ICON_SVG)
  return sharp(svg, { density: Math.max(72, Math.round(72 * (size / 64))) })
    .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png({ compressionLevel: 9 })
    .toBuffer()
}

/**
 * Compose a multi-size ICO file by hand.
 * Spec: ICONDIR (6) + ICONDIRENTRY × N (16 each) + image payloads.
 * We embed the PNG payloads directly — modern browsers (incl. Firefox)
 * accept PNG-in-ICO since IE11.
 */
function buildIco(pngBuffers /* [{ size, buffer }] */) {
  const N = pngBuffers.length
  const HEADER = 6
  const ENTRY = 16
  const dataOffsetStart = HEADER + ENTRY * N

  const dirBuf = Buffer.alloc(HEADER + ENTRY * N)
  // Header
  dirBuf.writeUInt16LE(0, 0)          // reserved
  dirBuf.writeUInt16LE(1, 2)          // type 1 = ICO
  dirBuf.writeUInt16LE(N, 4)          // count

  let offset = dataOffsetStart
  pngBuffers.forEach(({ size, buffer }, i) => {
    const e = HEADER + ENTRY * i
    dirBuf.writeUInt8(size === 256 ? 0 : size, e + 0)   // width
    dirBuf.writeUInt8(size === 256 ? 0 : size, e + 1)   // height
    dirBuf.writeUInt8(0, e + 2)                          // color count (0 = >256)
    dirBuf.writeUInt8(0, e + 3)                          // reserved
    dirBuf.writeUInt16LE(1, e + 4)                       // color planes
    dirBuf.writeUInt16LE(32, e + 6)                      // bits per pixel
    dirBuf.writeUInt32LE(buffer.length, e + 8)           // size
    dirBuf.writeUInt32LE(offset, e + 12)                 // offset
    offset += buffer.length
  })

  return Buffer.concat([dirBuf, ...pngBuffers.map((p) => p.buffer)])
}

/** Preview pictures. Their text is drawn as outlines, so they look the same on every machine. */
const picture = async (file) => sharp(await readFile(join(PUBLIC, file)), { density: 144 }).resize(1200, 630)
const jpeg = async (file) => (await picture(file)).jpeg({ quality: 86, mozjpeg: true }).toBuffer()
const AGENT_PICTURES = ["homepage", "agent-payments", "demos"]
const GENERAL_PICTURES = [
  "community", "comparison", "defi", "ecosystem-map", "ergo-features", "ergoscript", "faq", "get-erg",
  "general", "glossary", "grants", "intro", "introduction", "quiz", "research", "technology", "wallets",
]

async function main() {
  await ensureDir(PUBLIC)
  await ensureDir(APP)

  // Multi-size PNG icons (transparent background).
  const sizes = [16, 32, 48, 180, 192, 512]
  const png = {}
  for (const s of sizes) png[s] = await renderIcon(s)

  await writeFile(join(PUBLIC, "favicon-16.png"), png[16])
  await writeFile(join(PUBLIC, "favicon-32.png"), png[32])
  await writeFile(join(PUBLIC, "favicon-48.png"), png[48])
  await writeFile(join(PUBLIC, "apple-touch-icon.png"), png[180])
  // Manifest icons (kept in sync with public/manifest.json).
  for (const s of [192, 512]) {
    await writeFile(join(PUBLIC, `icon-${s}x${s}.png`), png[s])
  }
  const maskable = await sharp({ create: { width: 512, height: 512, channels: 3, background: "#000000" } })
    .composite([{ input: await renderIcon(300), gravity: "center" }])
    .png({ compressionLevel: 9 })
    .toBuffer()
  await writeFile(join(PUBLIC, "icon-maskable-512x512.png"), maskable)

  // Real multi-size ICO at /favicon.ico
  const ico = buildIco([
    { size: 16, buffer: png[16] },
    { size: 32, buffer: png[32] },
    { size: 48, buffer: png[48] },
  ])
  await writeFile(join(PUBLIC, "favicon.ico"), ico)

  // Next.js conventional file-system icons.
  await writeFile(join(APP, "icon.png"), png[192])
  await writeFile(join(APP, "apple-icon.png"), png[180])

  // Schema.org publisher logo. Multiple JSON-LD blocks reference these:
  // - /logo-ergo.svg → keep as a real SVG (was previously a PNG renamed
  //   to .svg, which Google's structured-data validators rejected).
  // - /logo.png → 1024×1024 PNG used by Article.publisher.logo, RSS feed,
  //   knowledge-graph references.
  const svgSource = await readFile(ICON_SVG)
  await writeFile(join(PUBLIC, "logo-ergo.svg"), svgSource)
  await writeFile(join(PUBLIC, "logo.png"), await renderIcon(1024))

  await writeFile(join(PUBLIC, "og-image.png"), await (await picture("og-image.svg")).png({ compressionLevel: 9 }).toBuffer())
  for (const [source, names] of [["og-image.svg", AGENT_PICTURES], ["og/general.svg", GENERAL_PICTURES]]) {
    const data = await jpeg(source)
    for (const name of names) await writeFile(join(PUBLIC, "og", `${name}.jpg`), data)
  }

  console.log("✓ icons + favicon + OG image regenerated")
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
