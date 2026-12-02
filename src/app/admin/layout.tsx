import { SiteDocument, siteMetadata } from "@/app/_components/site-document"

export const metadata = { ...siteMetadata, robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <SiteDocument lang="en">{children}</SiteDocument>
}
