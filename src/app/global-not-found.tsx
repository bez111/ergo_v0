import "@/app/globals.css"
import { NextIntlClientProvider } from "next-intl"
import NotFound from "./[locale]/not-found"

export const metadata = { title: "Page Not Found | Ergo Blockchain" }

/** Addresses that match no route. There is no locale layout around this page, so it brings its own provider for the links. */
export default function GlobalNotFound() {
  return (
    <html lang="en" className="dark">
      <body>
        <NextIntlClientProvider locale="en" messages={{}}>
          <NotFound />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
