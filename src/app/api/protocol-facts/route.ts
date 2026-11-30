import { ergoProtocolFacts } from "@/lib/protocol-facts"

export const dynamic = "force-static"

export function GET() {
  return Response.json(ergoProtocolFacts)
}
