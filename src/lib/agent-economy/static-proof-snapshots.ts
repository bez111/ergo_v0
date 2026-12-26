interface ProbeSnapshot {
  ok: boolean
  status: number | null
  ms: number
  error: string | null
}

const LATEST_FULL_RECEIPT_ID = "f8752d10a2ece92fbc88065c3b92b94da621ec65943098f43c9e084deb763d81"

const okProbe = (ms: number): ProbeSnapshot => ({ ok: true, status: 200, ms, error: null })

export const devServicesSnapshot = {
  ok: true,
  generated_at: "2026-05-24T19:34:46.295Z",
  counts: {
    total: 23,
    live: 21,
    guarded: 2,
    machine_readable: 20,
  },
  faucet: {
    configured: false,
    enabled: false,
    fallback_url: "https://testnet.ergofaucet.org/",
    reason: "Set a dedicated faucet backend/wallet and anti-abuse gate before enabling payouts.",
  },
  probes: {
    site_health: okProbe(63),
    agent_live: okProbe(1893),
    receipt_storage: okProbe(351),
    sage_accord: okProbe(1286),
    mcp_health: okProbe(171),
    agent_launch_kit: okProbe(66),
    wallet_agent_policy: okProbe(84),
    wallet_agent_reference_flow: okProbe(1325),
    wallet_agent_policy_playground: okProbe(86),
    ergo_connect: okProbe(79),
    agent_service_publish: okProbe(58),
    provider_onboarding: okProbe(61),
    agent_reputation: okProbe(57),
    agent_job_acceptance: okProbe(58),
    agent_job_quote: okProbe(61),
  },
}

export const sageActivitySnapshot = {
  ok: true,
  network: "testnet" as const,
  receiver: "3WwRauZrYjaQYgnS9P6U4i7Ng7MBzn8MSh4yPXA9qgcySrmkEdn6",
  total: 13,
  events: [
    {
      txId: LATEST_FULL_RECEIPT_ID,
      blockHeight: 356728,
      timestamp: 1779362275030,
      type: "settlement" as const,
      inflowNanoErg: 59878800000,
      paymentNanoErg: 1000000,
      noteBoxId: "c942939bead0faa601dfea59e222784052ff6d01709c670f036c53395ab72630",
    },
    {
      txId: "30ace821d11a3f19098f0d9dee09c016c858da105efa6904aef4a84bb6782a88",
      blockHeight: 356726,
      timestamp: 1779362090028,
      type: "issuance" as const,
      inflowNanoErg: 59879900000,
      paymentNanoErg: 1000000,
      noteBoxId: "c942939bead0faa601dfea59e222784052ff6d01709c670f036c53395ab72630",
    },
    {
      txId: "83ac762fd75fbe702eec19ad74ec8ac696243ea889974de6eca92216937bb8d3",
      blockHeight: 355491,
      timestamp: 1779306601829,
      type: "settlement" as const,
      inflowNanoErg: 59882000000,
      paymentNanoErg: 1000000,
      noteBoxId: "2c7ea0802ff5c36cf72859f0ade09e095812ad35bc89ebe00ca48816fa656415",
    },
    {
      txId: "cdec5f44316bf7338bbeccca049c055551521e9490392a95c722fd358a0dce79",
      blockHeight: 355489,
      timestamp: 1779306405093,
      type: "issuance" as const,
      inflowNanoErg: 59883100000,
      paymentNanoErg: 1000000,
      noteBoxId: "2c7ea0802ff5c36cf72859f0ade09e095812ad35bc89ebe00ca48816fa656415",
    },
  ],
}
