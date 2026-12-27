// The three transactions of a job: lock the money, pay the agent, give the money back.
import {
  ErgoAddress, OutputBuilder, RECOMMENDED_MIN_FEE_VALUE, SByte, SColl, SGroupElement, SInt, SParse, SSigmaProp, TransactionBuilder,
} from "@fleet-sdk/core"
import { blake2b256, hex, utf8 } from "@fleet-sdk/crypto"

/** job-payment.es, compiled. "npm test" checks that the two still match. */
export const CONTRACT =
  "197805040005c0a38601044004000404d802d601e4c6a70704d602b2a5730000eb02ea02d1ed90a37201edededed93c27202d0" +
  "e4c6a7050892c1720299c1a7730193db63087202db6308a793b1e4c67202040e730293c5b2a4730300c5a7987304ade4c6a7061" +
  "3d9010307cd7203ea02d191a37201e4c6a70408"

/** Network fee in nanoERG, 0.0011 ERG. The contract lets no more than this go to the miners. */
export const FEE = RECOMMENDED_MIN_FEE_VALUE

/** The 32 bytes that stand for a task or a result on the blockchain. The text itself stays with you. */
export const hash = (content) => blake2b256(typeof content === "string" ? utf8.decode(content) : content)

/**
 * What the client and the agent agree on before the money is locked.
 * @typedef {object} Terms
 * @property {string | Uint8Array} task  the job description
 * @property {bigint} price              in nanoERG: 1 ERG is 1_000_000_000n
 * @property {{ tokenId: string, amount: bigint }[]} [tokens]  a stablecoin or another token, on top of the price
 * @property {number} deadline           last block in which the result can be accepted
 * @property {Uint8Array} client         public key that gets a refund
 * @property {Uint8Array} agent          public key that gets the payment
 * @property {Uint8Array[]} reviewers    three different public keys
 */

/** The box that holds the money. The client creates it. After that only the contract decides. */
export function moneyBox({ task, price, tokens = [], deadline, client, agent, reviewers }) {
  const box = new OutputBuilder(price + FEE, CONTRACT)
  if (tokens.length) box.addTokens(tokens)
  return box.setAdditionalRegisters({
    R4: SSigmaProp(SGroupElement(client)),
    R5: SSigmaProp(SGroupElement(agent)),
    R6: SColl(SGroupElement, reviewers),
    R7: SInt(deadline),
    R8: SColl(SByte, hash(task)),
  })
}

/** 1. The client locks the money. "inputs" are the client's own boxes. */
export const lock = (terms, { inputs, height }) =>
  new TransactionBuilder(height)
    .from(inputs)
    .to(moneyBox(terms))
    .payFee(FEE)
    .sendChangeTo(ErgoAddress.fromPublicKey(terms.client))
    .build()

/**
 * The agent runs this before it starts to work. An empty list means that the money is there on the agreed terms.
 * Everything here is read from the box on the blockchain, not from what the client says.
 */
export function problems(box, terms) {
  if (box.ergoTree !== CONTRACT) return ["the money is not held by this contract"]
  const { agent, reviewers, deadline, task } = read(box)
  const keys = reviewers.map((key) => hex.encode(key))
  const agreed = terms.reviewers.map((key) => hex.encode(key))
  const held = Object.fromEntries(box.assets.map((asset) => [asset.tokenId, BigInt(asset.amount)]))
  return [
    hex.encode(agent) !== hex.encode(terms.agent) && "somebody else gets the payment",
    keys.length !== 3 || new Set(keys).size !== 3 ? "there are not three different reviewers" : false,
    keys.join() !== agreed.join() && "these are not the agreed reviewers",
    deadline !== terms.deadline && `the deadline is block ${deadline}, not ${terms.deadline}`,
    hex.encode(task) !== hex.encode(hash(terms.task)) && "the task is not the agreed one",
    BigInt(box.value) < terms.price + FEE && "there is less money than agreed",
    (terms.tokens ?? []).some((token) => (held[token.tokenId] ?? 0n) < token.amount) && "there are fewer tokens than agreed",
  ].filter(Boolean)
}

/** 2. The agent gets the money, and the hash of the accepted result stays next to it. Two reviewers have to sign. */
export const pay = (box, result, height) =>
  spend(box, everything(box, read(box).agent).setAdditionalRegisters({ R4: SColl(SByte, hash(result)) }), height)

/** 3. Nobody accepted the result in time: the client takes the money back. The client has to sign. */
export const refund = (box, height) => spend(box, everything(box, read(box).client), height)

/** The terms as they are written in the box. */
export const read = ({ additionalRegisters: { R4, R5, R6, R7, R8 } }) => ({
  client: SParse(R4),
  agent: SParse(R5),
  reviewers: SParse(R6),
  deadline: SParse(R7),
  task: SParse(R8),
})

/** All that the box holds, except the network fee, for the owner of this key. */
function everything(box, publicKey) {
  const output = new OutputBuilder(BigInt(box.value) - FEE, ErgoAddress.fromPublicKey(publicKey))
  return box.assets.length ? output.addTokens(box.assets) : output
}

const spend = (box, output, height) => new TransactionBuilder(height).from([box]).to(output).payFee(FEE).build()
