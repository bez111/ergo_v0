/** The brand card, for pages without a picture of their own. */
export const DEFAULT_SHARE_IMAGE = "/og/homepage.jpg"

/**
 * The picture for link previews. Social networks do not show AVIF or SVG, so an
 * infographic is replaced with its JPEG card (npm run optimize:og creates them).
 */
export function shareImage(source: string | undefined): string {
  if (!source) return DEFAULT_SHARE_IMAGE
  return source.replace(/^\/(?:og\/)?infographics\/([^/]+)\.avif$/, "/og/infographics/$1.jpg")
}
