/** A request body that the caller has to fix. `status` is the HTTP status to answer with. */
export class RequestBodyError extends Error {
  constructor(readonly status: 400 | 413, message: string) {
    super(message)
    this.name = "RequestBodyError"
  }
}

/** Read a JSON object. An oversized body, malformed JSON, null and arrays are refused. */
export async function readJsonObject(request: Request, maxBytes = 64 * 1024): Promise<Record<string, unknown>> {
  const tooLarge = () => new RequestBodyError(413, "Request body too large")
  if (Number(request.headers.get("content-length")) > maxBytes) throw tooLarge()
  const text = await request.text()
  if (Buffer.byteLength(text) > maxBytes) throw tooLarge()

  let body: unknown
  try {
    body = JSON.parse(text)
  } catch {
    throw new RequestBodyError(400, "Invalid JSON body.")
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new RequestBodyError(400, "Invalid JSON body.")
  }
  return body as Record<string, unknown>
}
