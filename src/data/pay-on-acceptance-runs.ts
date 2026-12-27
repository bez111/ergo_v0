/**
 * Public runs of examples/pay-on-acceptance on the test network, one for each ending. The numbers are in
 * testnet-job.json ("lock" and "payment") after "npm run testnet" and in testnet-late-job.json ("lock" and
 * "refund") after "npm run testnet late". As soon as a run stands here, the site links to it.
 */
export interface PublicRun {
  date: string
  /** The last block in which the result could be accepted. */
  deadline: number
  /** The transaction that locks the money. */
  lock: string
  /** The transaction that pays the agent or gives the money back. */
  end: string
}

export const publicRuns: { accepted?: PublicRun; missed?: PublicRun } = {}

export const testnetTransaction = (id: string) => `https://testnet.ergoplatform.com/transactions/${id}`
