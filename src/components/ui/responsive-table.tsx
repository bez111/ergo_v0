import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface TableData {
  [key: string]: string
}

interface ResponsiveTableProps {
  title: string
  headers: string[]
  data: TableData[]
  highlightColumn?: string
  className?: string
}

export function ResponsiveTable({ 
  title, 
  headers, 
  data, 
  highlightColumn,
  className 
}: ResponsiveTableProps) {
  return (
    <Card className={cn("bg-black border border-white/10 rounded-3xl overflow-hidden", className)}>
      <CardHeader>
        <CardTitle className="text-white text-center">{title}</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Desktop Table */}
        <div tabIndex={0} className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr className="border-b border-neutral-700">
                {headers.map((header, index) => (
                  <th 
                    key={header} 
                    className={cn(
                      "text-left p-4 font-semibold",
                      index === 0 ? "text-white" : 
                      highlightColumn === header ? "text-orange-400" : "text-neutral-300"
                    )}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-neutral-300">
              {data.map((row, index) => (
                <tr key={index} className="border-b border-neutral-800 hover:bg-neutral-800/30">
                  {headers.map((header, headerIndex) => (
                    <td 
                      key={header}
                      className={cn(
                        "p-4",
                        headerIndex === 0 ? "font-medium text-white" :
                        highlightColumn === header ? "text-orange-300" : ""
                      )}
                    >
                      {row[header]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden">
          {data.map((row, index) => (
            <details key={index} className="group border-b border-neutral-800 last:border-b-0">
              <summary className="flex cursor-pointer list-none items-center justify-between p-4 transition-colors hover:bg-neutral-800/30 [&::-webkit-details-marker]:hidden">
                <div className="flex-1">
                  <h3 className="mb-1 text-base font-medium text-white">{row[headers[0]]}</h3>
                  {highlightColumn && row[highlightColumn] && (
                    <p className="text-sm text-orange-400">{row[highlightColumn]}</p>
                  )}
                </div>
                <ChevronDown className="h-5 w-5 text-neutral-400 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <dl className="mx-4 mb-4 space-y-3 border-t border-neutral-800 pt-2">
                {headers.slice(1).map((header) => (
                  <div key={header}>
                    <dt className="mb-1 text-sm font-medium text-neutral-400">{header}:</dt>
                    <dd className={cn("text-sm text-neutral-300", highlightColumn === header && "text-orange-300")}>{row[header]}</dd>
                  </div>
                ))}
              </dl>
            </details>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
