import "server-only"

/** Payouts need a dedicated backend that holds the wallet. This site never signs them. */
export function faucetConfigured(): boolean {
  return Boolean(process.env.ERGO_TESTNET_FAUCET_BACKEND_URL && process.env.ERGO_TESTNET_FAUCET_BACKEND_TOKEN)
}

export function faucetEnabled(): boolean {
  return process.env.ERGO_TESTNET_FAUCET_ENABLED === "true" && faucetConfigured()
}
