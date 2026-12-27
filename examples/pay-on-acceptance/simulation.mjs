// A simulated Ergo blockchain with a client, an agent, three reviewers and one job. No wallet and no network needed.
// The contract is evaluated by the reference interpreter of Ergo, compiled to JavaScript (sigmastate-js).
import { BLOCKCHAIN_PARAMETERS, MockChain } from "@fleet-sdk/mock-chain"
import { CONTRACT, FEE, lock } from "./job.mjs"

export const TASK = "Translate the release notes into Spanish"
export const RESULT = "Notas de la version: pagos mas rapidos y tres errores corregidos."
export const PRICE = 1_000_000_000n
export const DEADLINE = 100
export const TOKEN = "03faf2cb329f2e90d6d23b58d91bbb6c046aa143261cc21f52fbe2824bfcbf04"

/**
 * Opens a job in block 50 and moves on, so that the next transaction lands in the given block. With "reviewers" a test
 * can write other keys into the contract than those of the three people.
 */
export function openJob({ block = 60, tokens = [], reviewers = (keys) => keys } = {}) {
  // Version 4 is what the main and the test network run today.
  const chain = new MockChain({ height: 49, parameters: { ...BLOCKCHAIN_PARAMETERS, blockVersion: 4 } })
  const names = ["client", "agent", "reviewer 1", "reviewer 2", "reviewer 3"]
  const [client, agent, ...people] = names.map((name) => chain.newParty(name))
  const contract = chain.addParty(CONTRACT, "contract")
  const terms = {
    task: TASK,
    price: PRICE,
    tokens,
    deadline: DEADLINE,
    client: client.key.publicKey,
    agent: agent.key.publicKey,
    reviewers: reviewers(people.map((person) => person.key.publicKey)),
  }
  const lockMoney = () => {
    client.addBalance({ nanoergs: PRICE + 2n * FEE, tokens })
    const transaction = lock(terms, { inputs: client.utxos.toArray(), height: chain.height })
    chain.execute(transaction, { signers: [client], throw: true })
    return contract.utxos.toArray().at(-1)
  }
  const box = lockMoney()
  chain.jumpTo(block - 1)
  return { chain, client, agent, reviewers: people, contract, terms, box, lockMoney }
}

/** Asks the network to accept a transaction with these signatures. Returns "accepted" or the reason for the refusal. */
export function send({ chain }, transaction, signers) {
  try {
    chain.execute(transaction, { signers })
    return "accepted"
  } catch (error) {
    return error.message ?? String(error)
  }
}
