import "@/app/globals.css"
import NotFound from "./[locale]/not-found"

export const metadata = { title: "Page Not Found | Ergo Platform" }

export default function GlobalNotFound() {
  return <html lang="en"><body><NotFound /></body></html>
}
