/** Public chain facts from Ergo testnet's /api/v1/transactions/{id}. Only the Note
 * input, matched receiver output, block height and timestamp are retained.
 * The May 20 and 21 artifact hashes were read from the published Sage receipt API
 * on 2026-11-30. The archived projection does not include the signed objects. */
interface HistoricalPayment {
  id: string
  noteBoxId: string
  receiver: string
  nanoErg: number
  settledAt: string
  height: number
  hashes?: {
    agreement_hash: `blake2b256:0x${string}`
    verification_receipt_hash: `blake2b256:0x${string}`
    settlement_receipt_hash: `blake2b256:0x${string}`
  }
}

export const historicalPayments: HistoricalPayment[] = [
  {
    id: "f697e4841dd9a0c689d0b83a311130b85a0cfbab123230a6c40284b44c4cafef",
    noteBoxId: "5d77ba6bd6594415502b8802b109a2abf7eacab82fa072c96a04fe5cf14884cd",
    receiver: "3Wz1LmuZoaHqpSPm1SkhmFCu726FfdqkesEkNsiKtpBBJXqAY28w",
    nanoErg: 1000000, height: 345673, settledAt: "2026-05-15T14:39:25.309Z",
  },
  {
    id: "83ac762fd75fbe702eec19ad74ec8ac696243ea889974de6eca92216937bb8d3",
    noteBoxId: "2c7ea0802ff5c36cf72859f0ade09e095812ad35bc89ebe00ca48816fa656415",
    receiver: "3WwRauZrYjaQYgnS9P6U4i7Ng7MBzn8MSh4yPXA9qgcySrmkEdn6",
    nanoErg: 1000000, height: 355491, settledAt: "2026-05-20T19:50:01.829Z",
    hashes: {
      agreement_hash: "blake2b256:0x6912a9324f4f86058a777348dda36630ca1d526bfb9851c158c9f266a4ffd58d",
      verification_receipt_hash: "blake2b256:0x2ddbac2e2221433447c13348462504f88fc328b836294cb78b39be3f8a5fb244",
      settlement_receipt_hash: "blake2b256:0xe59c723dc400d72281f7e9f3582cf2bafdcd7cb45fef3bfa8c95cbe8a1442d78",
    },
  },
  {
    id: "f8752d10a2ece92fbc88065c3b92b94da621ec65943098f43c9e084deb763d81",
    noteBoxId: "c942939bead0faa601dfea59e222784052ff6d01709c670f036c53395ab72630",
    receiver: "3WwRauZrYjaQYgnS9P6U4i7Ng7MBzn8MSh4yPXA9qgcySrmkEdn6",
    nanoErg: 1000000, height: 356728, settledAt: "2026-05-21T11:17:55.030Z",
    hashes: {
      agreement_hash: "blake2b256:0x7bbe425952efa0b912207e7c4b322079a0b5b3027cc5bc95b076376e4aeff404",
      verification_receipt_hash: "blake2b256:0xca885a458db9e584a54ceefdadfa3feb02e33c9978469311a3fee7dbacd2f767",
      settlement_receipt_hash: "blake2b256:0x80790a943f0189e5639b7070ddfe3aef43ab28aee40c193daa4c2d06bdf998c8",
    },
  },
]
