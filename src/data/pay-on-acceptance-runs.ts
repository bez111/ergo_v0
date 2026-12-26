/**
 * Public runs of examples/pay-on-acceptance. After "npm run testnet" the two numbers are in testnet-job.json
 * ("lock" and "payment"), after "npm run testnet late" in testnet-late-job.json ("lock" and "refund").
 * As soon as there is a run here, the status page and the quickstart link to it.
 */
interface PublicRun {
  date: string
  lock: string
  /** The agent was paid. */
  payment?: string
  /** The client took the money back. */
  refund?: string
}

export const publicRuns: PublicRun[] = []

export const testnetTransaction = (id: string) => `https://testnet.ergoplatform.com/transactions/${id}`
