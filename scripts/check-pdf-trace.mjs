import { readFile, readdir } from "node:fs/promises"
import { dirname, resolve } from "node:path"

const documents = resolve("public/docs/documents")
const trace = resolve(".next/server/app/api/pdf/[...path]/route.js.nft.json")
const { files } = JSON.parse(await readFile(trace, "utf8"))
const tracedPaths = new Set(files.map(file => resolve(dirname(trace), file)))
const pdfs = (await readdir(documents)).filter(name => name.endsWith(".pdf"))
const missing = pdfs.filter(name => !tracedPaths.has(resolve(documents, name)))
if (!pdfs.length || missing.length) {
  throw new Error(`PDF function trace contains ${pdfs.length - missing.length}/${pdfs.length} documents. Missing: ${missing.join(", ")}`)
}
console.log(`PDF function trace includes all ${pdfs.length} documents.`)
