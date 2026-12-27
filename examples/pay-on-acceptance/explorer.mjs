// The public test network, through the HTTP API of its explorer.
const api = process.env.ERGO_EXPLORER_API ?? "https://api-testnet.ergoplatform.com"

async function ask(path, options) {
  const reply = await fetch(api + path, { ...options, signal: AbortSignal.timeout(30_000) })
  const body = await reply.text()
  if (reply.status === 404) return null
  if (!reply.ok) throw new Error(`The test network's explorer answered ${reply.status}: ${body.slice(0, 300)}`)
  return JSON.parse(body)
}

/** The last ten blocks, newest first. */
export const lastBlocks = async () => (await ask("/api/v1/blocks/headers?limit=10")).items

/** The boxes that belong to this address and are not spent yet. */
export async function boxesOf(address) {
  const { items } = await ask(`/api/v1/boxes/unspent/byAddress/${address}?limit=100`)
  return items.map(({ boxId, transactionId, index, ergoTree, creationHeight, value, assets, additionalRegisters }) => ({
    boxId, transactionId, index, ergoTree, creationHeight, value: String(value),
    assets: assets.map(({ tokenId, amount }) => ({ tokenId, amount: String(amount) })),
    additionalRegisters: Object.fromEntries(Object.entries(additionalRegisters).map(([name, { serializedValue }]) => [name, serializedValue])),
  }))
}

export const send = (signed) =>
  ask("/api/v1/mempool/transactions/submit", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: signed.to_json(),
  })

/** True once a block has included the transaction. */
export const isConfirmed = async (id) => (await ask(`/api/v1/transactions/${id}`)) !== null

export const linkTo = (id) => `https://testnet.ergoplatform.com/transactions/${id}`
