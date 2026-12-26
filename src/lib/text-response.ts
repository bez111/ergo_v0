/** Plain text for programs that read the site, kept by caches for a day. */
export const textResponse = (text: string) =>
  new Response(text, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=86400",
    },
  })
