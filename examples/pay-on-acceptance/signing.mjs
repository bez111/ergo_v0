// Signatures. Everybody signs on their own computer with their own key, and no key ever leaves it.
//
// Two reviewers accept a result in three steps. What they send to each other is text without secrets,
// so it can travel by chat, mail or an HTTP API.
//
//   second reviewer:  const { mine, shared } = signer.promise(payment, secondKey)      sends "shared"
//   first reviewer:   const half = signer.accept(payment, firstKey, shared)            sends "half"
//   second reviewer:  const signed = signer.finish(payment, secondKey, { mine, half, first, absent })
//
// The finished proof says that two of the three reviewers have accepted. It does not say which two.
//
// A promise is good for one signature. Whoever sees two signatures made from the same promise can work out the private
// key, so if anything goes wrong on the way, throw it away and start again from the first step.
import { SByte, SColl } from "@fleet-sdk/core"
import { hash } from "./job.mjs"

const text = (value) => JSON.stringify(value, (_, item) => (typeof item === "bigint" ? String(item) : item))

/**
 * @param {typeof import("ergo-lib-wasm-nodejs")} ergo  ergo-lib-wasm-nodejs, or ergo-lib-wasm-browser on a web page
 * @param {object[]} headers  the last ten blocks of the network, newest first
 */
export function createSigner(ergo, headers) {
  // The network checks a transaction in the block that includes it, which is the next one.
  const next = { ...headers[0], height: headers[0].height + 1, parentId: headers[0].id }
  const context = new ergo.ErgoStateContext(
    ergo.PreHeader.from_block_header(ergo.BlockHeader.from_json(text(next))),
    ergo.BlockHeaders.from_json(headers.map(text)),
    ergo.Parameters.default_parameters(),
  )
  const nothing = () => ergo.ErgoBoxes.empty()
  const read = ({ transaction, boxes }) => ({
    unsigned: ergo.UnsignedTransaction.from_json(text(transaction)),
    inputs: ergo.ErgoBoxes.from_boxes_json(boxes.map(text)),
  })
  const wallet = (privateKey) => {
    const secrets = new ergo.SecretKeys()
    secrets.add(ergo.SecretKey.dlog_from_bytes(privateKey))
    return ergo.Wallet.from_secrets(secrets)
  }
  const people = (publicKeys) => {
    const list = new ergo.Propositions()
    for (const key of publicKeys) list.add_proposition_from_byte(Uint8Array.from([0xcd, ...key]))
    return list
  }
  const spent = new Set()
  const isValid = (signed, { inputs }, input = 0) => ergo.verify_tx_input_proof(input, context, signed, inputs, nothing())

  /** A reviewer signs only for the result that they have in front of them. */
  function job({ transaction, box, result }) {
    if (transaction.outputs[0].additionalRegisters.R4 !== SColl(SByte, hash(result)).toHex()) {
      throw new Error("This payment is for another result than the one you have checked.")
    }
    return read({ transaction, boxes: [box] })
  }

  return {
    /** One key is enough: the client locks the money or takes it back. */
    sign(transaction, boxes, privateKey) {
      const { unsigned, inputs } = read({ transaction, boxes })
      return wallet(privateKey).sign_transaction(context, unsigned, inputs, nothing())
    },

    /** Step 1, second reviewer. "mine" stays on this computer, "shared" goes to the first reviewer. */
    promise(payment, privateKey) {
      const { unsigned, inputs } = job(payment)
      const mine = wallet(privateKey).generate_commitments(context, unsigned, inputs, nothing()).to_json()
      const shared = hints({}, mine.publicHints, (hint) => hint.hint !== "cmtWithSecret")
      return { mine: text(mine), shared: text(shared) }
    },

    /** Step 2, first reviewer. The answer goes back to the second one. The network would not take it yet. */
    accept(payment, privateKey, shared) {
      const { unsigned, inputs } = job(payment)
      const bag = ergo.TransactionHintsBag.from_json(shared)
      return wallet(privateKey).sign_transaction_multi(context, unsigned, inputs, nothing(), bag).to_json()
    },

    /** Step 3, second reviewer. The transaction is complete and can be sent to the network. */
    finish(payment, privateKey, { mine, half, first, absent }) {
      const { unsigned, inputs } = job(payment)
      if (spent.has(mine)) throw new Error("This promise has been used. Make a new one and start again.")
      spent.add(mine)
      const signature = ergo.Transaction.from_json(half)
      const theirs = ergo.extract_hints(signature, context, inputs, nothing(), people([first]), people([absent])).to_json()
      const own = JSON.parse(mine)
      const bag = ergo.TransactionHintsBag.from_json(text({
        secretHints: join(own.secretHints, theirs.secretHints),
        publicHints: join(own.publicHints, theirs.publicHints),
      }))
      const signed = wallet(privateKey).sign_transaction_multi(context, unsigned, inputs, nothing(), bag)
      if (!isValid(signed, { inputs })) throw new Error("The two signatures do not fit together.")
      return signed
    },

    /** Whether the network would let this transaction spend its inputs. */
    verify(signed, boxes) {
      const inputs = ergo.ErgoBoxes.from_boxes_json(boxes.map(text))
      return boxes.every((_, index) => isValid(signed, { inputs }, index))
    },
  }
}

const hints = (secretHints, publicHints, keep) => ({
  secretHints,
  publicHints: Object.fromEntries(Object.entries(publicHints).map(([input, list]) => [input, list.filter(keep)])),
})
const join = (one, other) => ({ 0: [...(one[0] ?? []), ...(other[0] ?? [])] })
