// The supply cap is expressed exactly in ERG. Display rounding belongs to the consumer.
export const ergoProtocolFacts = {
  network: "Ergo mainnet",
  asset: "ERG",
  launch: {
    date: "2019-07-01",
    source: "https://ergoplatform.org/en/blog/Ergoversary-The-Last-Five-Years-And-The-Next-Five/",
    checkedOn: "2026-11-30",
  },
  maximumSupply: {
    value: 97_739_924.5,
    unit: "ERG",
    source: "https://docs.ergoplatform.com/faq/",
    checkedOn: "2026-11-30",
  },
  publisher: {
    name: "Ergo Blockchain community portal",
    source: "https://www.ergoblockchain.org/legal/terms",
  },
  sage: {
    network: "testnet",
    mainnetStatusUrl: "https://www.ergoblockchain.org/api/agent-economy/mainnet-gate",
  },
} as const

export const maximumSupplyErg = ergoProtocolFacts.maximumSupply.value.toLocaleString("en-US")
