// Runs examples/pay-on-acceptance in the visitor's browser: new keys, real signatures and the contract engine
// that Ergo wallets use. Nothing leaves the page.
import { ErgoAddress, ErgoBox } from "@fleet-sdk/core"
import { moneyBox, pay, refund } from "../../../examples/pay-on-acceptance/job.mjs"
import { createSigner } from "../../../examples/pay-on-acceptance/signing.mjs"

export type Action = "pay" | "elsewhere" | "refund"

export interface Choice {
  action: Action
  /** Which of the three reviewers have accepted the result. */
  accepted: readonly boolean[]
  late: boolean
}

const DEADLINE = 100
const RESULT = "Notas de la version: pagos mas rapidos y tres errores corregidos."

// A real block of the test network. The contract looks at nothing in it but the height.
const BLOCK = {
  id: "23c9b21da673bf8b842d821803d754794455caaa3371dee4040887ffadbb8664",
  parentId: "98100c9389f285e1537163c4061132f34c23ea5cca5732f0cd09e7d6a5c4283b",
  version: 4,
  timestamp: 1798283022329,
  nBits: 16842752,
  votes: "000000",
  stateRoot: "4163c30c1989036019690ef0a77a6c397cb286289a288ffd9d9fe6fe6ecd373018",
  adProofsRoot: "a8c2d37e998b634900f3892e0374e37083069cd2b0992e8ccd6b85eb67324c77",
  transactionsRoot: "3260f9d71d8502a74f6fdf64f3d96f1c7a253b8be796e2e032b95dd787e4e417",
  extensionHash: "74501773e5e4002b2cdc4727f50b1296fc0dfcd43f5abf6c01cfccc1bca05118",
  powSolutions: {
    pk: "02339b416a576ed390679cd7372902f04a442177ef067ee223036d5864b98a26cb",
    w: "0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798",
    n: "3c35379cf600f7fa",
    d: "0",
  },
}

/** Whether the contract lets the money go. Throws when the engine itself does not work. */
export async function runContract({ action, accepted, late }: Choice): Promise<{ allowed: boolean; milliseconds: number }> {
  const ergo = await import("ergo-lib-wasm-browser")
  const started = performance.now()

  const newKey = () => {
    const secret = ergo.SecretKey.random_dlog()
    return { privateKey: secret.to_bytes(), publicKey: secret.get_address().content_bytes() }
  }
  const [client, agent, stranger, ...reviewers] = Array.from({ length: 6 }, newKey)
  const box = new ErgoBox(
    moneyBox({
      task: "Translate the release notes into Spanish",
      price: BigInt(1_000_000_000),
      deadline: DEADLINE,
      client: client.publicKey,
      agent: agent.publicKey,
      reviewers: reviewers.map((reviewer) => reviewer.publicKey),
    }).setCreationHeight(50).build(),
    BLOCK.id,
    0,
  ).toPlainObject("EIP-12")

  // The transaction lands in the block after the last known one.
  const last = late ? DEADLINE : DEADLINE - 1
  const signer = createSigner(ergo as never, Array.from({ length: 10 }, (_, index) => ({ ...BLOCK, height: last - index })))

  const attempt = () => {
    if (action === "refund") return signer.sign(refund(box, last).toEIP12Object(), [box], client.privateKey)

    const transaction = pay(box, RESULT, last).toEIP12Object()
    if (action === "elsewhere") transaction.outputs[0].ergoTree = ErgoAddress.fromPublicKey(stranger.publicKey).ergoTree

    const [first, second] = reviewers.filter((_, index) => accepted[index])
    if (!second) return signer.sign(transaction, [box], (first ?? agent).privateKey)

    const absent = reviewers.find((reviewer) => reviewer !== first && reviewer !== second)!
    const payment = { transaction, box, result: RESULT }
    const { mine, shared } = signer.promise(payment, second.privateKey)
    const half = signer.accept(payment, first.privateKey, shared)
    return signer.finish(payment, second.privateKey, { mine, half, first: first.publicKey, absent: absent.publicKey })
  }

  let allowed: boolean
  try {
    allowed = signer.verify(attempt(), [box])
  } catch (error) {
    // The engine refuses to sign what the contract does not allow. Any other failure is not an answer.
    if (!/reduced to false|does not have enough witnesses/i.test(String(error))) throw error
    allowed = false
  }
  return { allowed, milliseconds: performance.now() - started }
}
