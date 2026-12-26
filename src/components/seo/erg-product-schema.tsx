import { JsonLd } from "@/components/seo/json-ld"
import { siteConfig } from "@/config/site-config"

/** Structured data about ERG. Not a Product: search engines expect an offer or reviews there, and the site has neither. */
export function ERGProductSchema() {
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "FinancialProduct",
        "@id": `${siteConfig.siteUrl}/#ERG`,
        name: "Ergo (ERG)",
        alternateName: ["ERG", "Ergo Token", "Ergo Coin"],
        description:
          "Native cryptocurrency of the Ergo PoW/eUTXO network, used for settlement, fees, smart contracts, receipt-bearing workflows, Babel Fees and storage rent.",
        category: "Cryptocurrency",
        image: `${siteConfig.siteUrl}/og-image.png`,
        url: siteConfig.siteUrl,
      }}
    />
  )
}
