import type { Metadata } from "next"
import Link from "next/link"
import { PDFList, PDFViewer } from "@/components/pdf/pdf-viewer"
import { coreDocuments, ergoWhitepaper, getDocumentUrl } from "@/lib/documents-data"
import { getPathname } from "@/i18n/navigation"
import type { Locale } from "@/i18n/request"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FileText, BookOpen, Microscope, Code } from "lucide-react"

export const metadata: Metadata = {
  title: "Documents & Resources — Ergo Platform",
  description: "Access whitepapers, technical documentation, research papers, and guides for the Ergo blockchain platform.",
  keywords: ["Ergo whitepaper", "blockchain research", "technical documentation", "ErgoScript guides"],
}

export default async function DocumentsPage({ params }: { params: Promise<{ locale: Locale }> }) {
  const { locale } = await params
  return (
    <BackgroundWrapper>
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          
          {/* Header */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center gap-2 mb-4">
              <FileText className="w-8 h-8 text-orange-400" />
            </div>
            
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Documents & Resources
            </h1>
            
            <p className="text-xl text-neutral-300 max-w-3xl mx-auto">
              Access official whitepapers, technical documentation, research papers, and comprehensive guides for the Ergo blockchain platform.
            </p>
          </div>

          {/* Categories */}
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <div className="bg-black/80 border border-white/10 rounded-2xl p-6 text-center hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
              <BookOpen className="w-8 h-8 text-orange-400 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">Whitepapers</h3>
              <p className="text-neutral-400 text-sm">Foundational documents</p>
            </div>
            
            <div className="bg-black/80 border border-white/10 rounded-2xl p-6 text-center hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
              <Code className="w-8 h-8 text-orange-400 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">Technical Docs</h3>
              <p className="text-neutral-400 text-sm">Implementation details</p>
            </div>
            
            <div className="bg-black/80 border border-white/10 rounded-2xl p-6 text-center hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
              <Microscope className="w-8 h-8 text-orange-400 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">Research Papers</h3>
              <p className="text-neutral-400 text-sm">Academic studies</p>
            </div>
            
            <div className="bg-black/80 border border-white/10 rounded-2xl p-6 text-center hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
              <FileText className="w-8 h-8 text-orange-400 mx-auto mb-3" />
              <h3 className="text-white font-semibold mb-2">User Guides</h3>
              <p className="text-neutral-400 text-sm">How-to documentation</p>
            </div>
          </div>

          {/* Documents List */}
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-white mb-8">Available Documents</h2>
            <PDFList documents={coreDocuments} />
            <div className="mt-4 rounded-2xl border border-white/10 bg-black/80 p-6">
              <h3 className="font-semibold text-white">Mining Guide &amp; Pool Setup</h3>
              <p className="mt-2 text-sm text-neutral-400">Set up mining software, choose a pool, or configure solo mining.</p>
              <Link href={getPathname({ locale, href: "/docs/miners/mining-guides" })} className="mt-3 inline-block text-orange-400 underline">
                Read the mining guide
              </Link>
            </div>
          </div>

          {/* Example PDF Viewer */}
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-white mb-8">Featured Document</h2>
            <PDFViewer 
              src={getDocumentUrl(ergoWhitepaper.filename)}
              title={ergoWhitepaper.title}
              description={ergoWhitepaper.description}
              downloadName={ergoWhitepaper.filename}
              height="800px"
            />
          </div>

        </div>
      </div>
    </BackgroundWrapper>
  )
}
