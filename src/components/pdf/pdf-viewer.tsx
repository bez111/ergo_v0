"use client"

import { useState } from 'react'
import { Download, ExternalLink, FileText } from 'lucide-react'
import { getDocumentUrl, type Document } from '@/lib/documents-data'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface PDFViewerProps {
  src: string
  title: string
  description?: string
  downloadName?: string
  height?: string
  showDownload?: boolean
  showExternalLink?: boolean
}

export function PDFViewer({ 
  src, 
  title, 
  description, 
  downloadName, 
  height = "600px",
  showDownload = true,
  showExternalLink = true 
}: PDFViewerProps) {
  const [error, setError] = useState(false)

  const downloadUrl = src.startsWith('/') ? src : `/api/pdf/${src}`
  const viewUrl = downloadUrl

  return (
    <Card className="bg-black/80 border border-white/10 rounded-3xl backdrop-blur-sm">
      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-orange-400" />
              {title}
            </CardTitle>
            {description && (
              <p className="text-neutral-400 text-sm mt-2">{description}</p>
            )}
          </div>
          
          <div className="flex gap-2">
            {showDownload && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10"
              >
                <a 
                  href={downloadUrl} 
                  download={downloadName || title}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-4 h-4 mr-1" />
                  Download
                </a>
              </Button>
            )}
            
            {showExternalLink && (
              <Button
                variant="outline"
                size="sm"
                asChild
                className="border-white/20 text-white hover:bg-white/10"
              >
                <a 
                  href={viewUrl} 
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink className="w-4 h-4 mr-1" />
                  Open
                </a>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-0">
        <div className="relative" style={{ height }}>
          {error ? (
            <div className="flex items-center justify-center h-full bg-black/60 text-center p-8">
              <div>
                <FileText className="w-12 h-12 text-neutral-600 mx-auto mb-4" />
                <p className="text-neutral-400 mb-4">Unable to load PDF preview</p>
                <Button asChild variant="outline" className="border-orange-500/30 text-orange-400">
                  <a href={downloadUrl} target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Download PDF
                  </a>
                </Button>
              </div>
            </div>
          ) : (
            <iframe
              src={viewUrl}
              className="w-full h-full rounded-b-3xl"
              onError={() => setError(true)}
              title={`PDF: ${title}`}
              loading="lazy"
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}

export function PDFList({ documents }: { documents: Document[] }) {
  return (
    <div className="grid gap-4">
      {documents.map((doc) => (
        <Card key={doc.filename} className="bg-black/80 border border-white/10 rounded-2xl hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <FileText className="w-5 h-5 text-orange-400" />
                  <h3 className="text-white font-semibold">{doc.title}</h3>
                  <span className="px-2 py-1 rounded-full text-xs capitalize bg-orange-500/10 text-orange-400 border border-orange-500/20">
                    {doc.category}
                  </span>
                </div>
                <p className="text-neutral-400 text-sm mb-3">{doc.description}</p>
                <div className="flex gap-4 text-xs text-neutral-400">
                  {doc.size && <span>Size: {doc.size}</span>}
                  {doc.pages && <span>Pages: {doc.pages}</span>}
                </div>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="border-orange-500/30 text-orange-400 hover:bg-orange-500/10"
                >
                  <a 
                    href={getDocumentUrl(doc.filename)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-4 h-4 mr-1" />
                    View
                  </a>
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  asChild
                  className="border-white/20 text-white hover:bg-white/10"
                >
                  <a 
                    href={getDocumentUrl(doc.filename)}
                    download={doc.filename}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </a>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
