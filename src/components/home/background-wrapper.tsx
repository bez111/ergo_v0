/**
 * The neon city behind the first screen of a page. It fades out further down: long texts stand on plain black,
 * where they are easier to read. It starts behind the header and fills the whole window, so browsers take it for a
 * background and measure the loading speed (LCP) by the text.
 */
export function BackgroundWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-20 h-[calc(max(100lvh,46rem)+5rem)] overflow-hidden [mask-image:linear-gradient(to_bottom,black_55%,transparent)]">
        <div className="absolute inset-0 bg-[url(/cyberpunk-grid.webp)] bg-cover bg-center opacity-30" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.6)_100%)]" />
      </div>
      <div className="relative z-10">{children}</div>
    </div>
  )
}
