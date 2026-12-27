/**
 * Spending policy and request authentication for the Sage signer.
 *
 * Every decision here is based on data that ends up under the signature:
 * the guarding script (ergoTree), the value and the assets of each box. A
 * display field such as `address` is never consulted, and anything that
 * cannot be read exactly is refused.
 */

import crypto from "node:crypto"
import { ErgoAddress, ErgoBox, FEE_CONTRACT } from "@fleet-sdk/core"

const MAX_LONG = 9_223_372_036_854_775_807n // Ergo stores amounts as a signed 64-bit integer.

export class PolicyViolation extends Error {
  constructor(message, detail = {}) {
    super(message)
    this.name = "PolicyViolation"
    this.detail = detail
  }
}

/** Constant-time bearer check. Digests have equal length for any header value. */
export function bearerMatches(header, token) {
  const presented = typeof header === "string" && header.startsWith("Bearer ") ? header.slice(7) : ""
  const digest = (value) => crypto.createHash("sha256").update(value, "utf8").digest()
  return crypto.timingSafeEqual(digest(presented), digest(token)) && presented.length > 0
}

/** Read a whole number from the environment, or refuse to start. */
export function wholeNumber(name, value, fallback, minimum = 1n) {
  const raw = value === undefined || value === "" ? fallback : value
  if (!/^\d+$/.test(raw) || BigInt(raw) < minimum) {
    throw new Error(`${name} must be a whole number of at least ${minimum}, got ${JSON.stringify(raw)}`)
  }
  return BigInt(raw)
}

/** Resolve configured addresses to scripts once, at startup. */
export function scriptsFor(addresses, network) {
  return new Set(
    addresses.map((address) => {
      if (!ErgoAddress.validate(address)) throw new Error(`Invalid address in the whitelist: ${address}`)
      if (ErgoAddress.getNetworkType(address) !== network) {
        throw new Error(`Whitelisted address belongs to another network: ${address}`)
      }
      return ErgoAddress.fromBase58(address).ergoTree.toLowerCase()
    }),
  )
}

/**
 * Check an unsigned EIP-12 transaction against the signer policy.
 *
 * Returns the nanoERG that leaves the wallet (miner fee included) or throws
 * PolicyViolation.
 */
export function assertWithinPolicy(tx, { selfTree, maxSpend, allowedTrees }) {
  const inputs = nonEmptyList(tx?.inputs, "inputs")
  const outputs = nonEmptyList(tx?.outputs, "outputs")
  const self = selfTree.toLowerCase()
  const walletTokens = new Map()
  let spend = 0n

  inputs.forEach((input, index) => {
    const tree = scriptOf(input, `inputs[${index}]`)
    // The box id commits to the contents, so a matching id proves that the
    // tokens listed here are the tokens being spent.
    if (!hasAuthenticId(input)) {
      throw new PolicyViolation("input contents do not match the box id", { input: index })
    }
    if (tree === self) {
      for (const [tokenId, amount] of assetsOf(input, `inputs[${index}]`)) {
        walletTokens.set(tokenId, (walletTokens.get(tokenId) ?? 0n) + amount)
      }
    }
  })

  outputs.forEach((output, index) => {
    const tree = scriptOf(output, `outputs[${index}]`)
    const value = amountOf(output.value, `outputs[${index}].value`)
    const assets = assetsOf(output, `outputs[${index}]`)

    if (tree === self) {
      for (const [tokenId, amount] of assets) {
        if (walletTokens.has(tokenId)) walletTokens.set(tokenId, walletTokens.get(tokenId) - amount)
      }
      return
    }

    if (assets.length > 0) {
      throw new PolicyViolation("tx sends tokens to another script", { output: index })
    }
    if (allowedTrees.size > 0 && !allowedTrees.has(tree) && tree !== FEE_CONTRACT.toLowerCase()) {
      throw new PolicyViolation("tx pays a script outside the whitelist", { output: index })
    }
    spend += value
  })

  for (const [tokenId, missing] of walletTokens) {
    if (missing > 0n) throw new PolicyViolation("tx does not return every wallet token", { tokenId })
  }
  if (spend > maxSpend) {
    throw new PolicyViolation(`tx sends ${spend} nanoERG out of the wallet, cap is ${maxSpend}`, {
      spend: String(spend),
      cap: String(maxSpend),
    })
  }
  return spend
}

function nonEmptyList(value, label) {
  if (!Array.isArray(value) || value.length === 0) throw new PolicyViolation(`${label} must be a non-empty list`)
  return value
}

function scriptOf(box, label) {
  const tree = box?.ergoTree
  if (typeof tree !== "string" || !/^(?:[0-9a-f]{2})+$/i.test(tree)) {
    throw new PolicyViolation(`${label}.ergoTree must be a hex script`)
  }
  return tree.toLowerCase()
}

function amountOf(value, label) {
  // BigInt() alone would also accept "", " 5 ", "0x10", true and negative numbers.
  const exact =
    typeof value === "bigint" ||
    (typeof value === "number" && Number.isSafeInteger(value)) ||
    (typeof value === "string" && /^\d{1,19}$/.test(value))
  const amount = exact ? BigInt(value) : 0n
  if (amount <= 0n || amount > MAX_LONG) throw new PolicyViolation(`${label} must be a positive whole number`)
  return amount
}

function assetsOf(box, label) {
  const assets = box.assets ?? []
  if (!Array.isArray(assets)) throw new PolicyViolation(`${label}.assets must be a list`)
  return assets.map((asset, index) => {
    if (typeof asset?.tokenId !== "string" || !/^[0-9a-f]{64}$/i.test(asset.tokenId)) {
      throw new PolicyViolation(`${label}.assets[${index}].tokenId must be a token id`)
    }
    return [asset.tokenId.toLowerCase(), amountOf(asset.amount, `${label}.assets[${index}].amount`)]
  })
}

function hasAuthenticId(box) {
  try {
    return ErgoBox.validate({
      ...box,
      value: BigInt(box.value),
      assets: (box.assets ?? []).map(({ tokenId, amount }) => ({ tokenId, amount: BigInt(amount) })),
      additionalRegisters: box.additionalRegisters ?? {},
    })
  } catch {
    return false
  }
}
