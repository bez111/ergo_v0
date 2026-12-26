 
import { docsMetadata } from "@/lib/seo/docs-metadata";
import { Link } from "@/i18n/navigation";
import { Shield, FileText, Lock, Cpu, CheckCircle, AlertTriangle, ExternalLink, Info } from "lucide-react";

export const metadata = docsMetadata("/docs/introduction/audit")

export default function AuditPage() {
  return (
    <div className="px-4 max-w-3xl mx-auto pb-24">
      {/* Hero Section */}
      <div className="mb-8">
        <p className="text-orange-400 font-mono text-xs uppercase tracking-widest mb-3">Security · Historical Record</p>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-cyan-400 bg-clip-text text-transparent mb-4 leading-tight pb-1">
          Pre-Launch Security Audit (2019)
        </h1>
        <p className="text-xl text-gray-400 mb-4">
          This page documents the original pre-mainnet cryptographic audit of Ergo, performed by{" "}
          <a href="https://aumasson.jp/" target="_blank" rel="noopener noreferrer" className="underline text-orange-300 hover:text-orange-200">Jean-Philippe Aumasson (veorq)</a>{" "}
          in December 2019, before the protocol went live.
        </p>
      </div>

      {/* Freshness banner */}
      <div className="bg-yellow-500/5 border border-yellow-500/30 rounded-xl p-5 mb-8">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-yellow-400 mt-0.5 shrink-0" />
          <div className="text-sm text-neutral-300 leading-relaxed">
            <p className="mb-2">
              <strong className="text-white">This is the original 2019 review</strong> — kept on this page for historical
              reference. It is <em>not</em> a current security guarantee for the live protocol, ecosystem dApps,
              wallets, bridges, or experimental SDKs (such as ChainCash and the agent-economy stack).
            </p>
            <p>
              For current security status, follow the{" "}
              <a href="https://github.com/ergoplatform/ergo/security/advisories" target="_blank" rel="noopener noreferrer" className="text-orange-400 hover:text-orange-300 underline underline-offset-2">
                Ergo node security advisories
              </a>{" "}
              on GitHub. For ecosystem projects (wallets, bridges, dApps, SDKs) — review the project&apos;s
              own repository and any audits they publish before committing significant value. To report a
              security issue here, follow the{" "}
              <Link href="/legal/security" className="text-orange-400 hover:text-orange-300 underline underline-offset-2">
                responsible disclosure policy
              </Link>.
            </p>
          </div>
        </div>
      </div>

      {/* Summary Section */}
      <div className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-green-400" /> Summary (2019)
        </h2>
        <ul className="list-disc pl-6 text-gray-300 space-y-2">
          <li>The audit covered: Sigma protocol proofs, wallet secret storage, and Proof-of-Work validation.</li>
          <li>No critical vulnerabilities were found at the time of review.</li>
          <li>Recommendations were made for password policies and parameter validation.</li>
        </ul>
        <div className="text-sm text-gray-400 mt-4">
          <span className="italic">Ergo security assessment by Jean-Philippe Aumasson, 7 December 2019.</span>
        </div>
      </div>

      {/* Sigma Protocol Proofs Section */}
      <div className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" /> Sigma Protocol Proofs
        </h2>
        <p className="text-gray-300 mb-4">
          The Ergo protocol relies on ErgoScript, a scripting language supporting sigma-statements, which can be proven and verified through non-interactive proofs of knowledge. The audit reviewed the implementation for safe encoding, serialization, and correct verification logic.
        </p>
        <ul className="list-disc pl-6 text-gray-300 space-y-2">
          <li>Reviewed code from <span className="text-orange-300">SigSerializer</span>, <span className="text-orange-300">Interpreter</span>, and <span className="text-orange-300">ProverInterpreter</span>.</li>
          <li>No security issues identified in proof creation or verification.</li>
          <li>Scala eliminates certain bug classes, but care is still needed for unhandled errors.</li>
        </ul>
      </div>

      {/* Wallet Section */}
      <div className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
          <Lock className="w-5 h-5 text-orange-400" /> Wallet
        </h2>
        <p className="text-gray-300 mb-4">
          The audit reviewed wallet secret storage and recovery, focusing on entropy generation, BIP39 mnemonic, and AES-GCM encryption. Two main risks were identified:
        </p>
        <ul className="list-disc pl-6 text-gray-300 space-y-2">
          <li><span className="text-orange-300">Password length:</span> No enforced minimum. Recommendation: require at least 16 characters for strong security.</li>
          <li><span className="text-orange-300">Memory safety:</span> Secret values may remain in memory after execution due to garbage collection. This is a limitation of Scala and most modern languages.</li>
        </ul>
        <div className="text-sm text-gray-400 mt-2">
          <AlertTriangle className="inline w-4 h-4 text-yellow-400 mr-1" />
          <span>Protect your wallet machine from malware and viruses. Side-channel attacks are not mitigated at the software level.</span>
        </div>
      </div>

      {/* PoW Validation Section */}
      <div className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6 mb-8">
        <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyan-400" /> Proof-of-Work Validation
        </h2>
        <p className="text-gray-300 mb-4">
          The audit reviewed the latest Autolykos PoW verification logic, ensuring it matches the protocol specification and is properly integrated into block header validation.
        </p>
        <ul className="list-disc pl-6 text-gray-300 space-y-2">
          <li>Stricter validation of <span className="text-orange-300">k</span> and <span className="text-orange-300">n</span> parameters recommended.</li>
          <li>Assert that <span className="text-orange-300">k</span> and <span className="text-orange-300">n</span> are positive values.</li>
          <li>Changing these parameters requires a new network or protocol fork.</li>
        </ul>
      </div>

      {/* Report Link */}
      <div className="mt-8 space-y-3">
        <div className="flex items-center gap-2">
          <ExternalLink className="w-5 h-5 text-cyan-400" />
          <a
            href="https://ergoplatform.org/en/blog/2020_01_12_security_audit/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-300 underline hover:text-cyan-200 font-semibold"
          >
            Full audit report — published 2020-01-12 on ergoplatform.org
          </a>
        </div>
        <p className="text-xs text-neutral-400">
          The original 2019 review is published in full as a blog post on the
          ergoplatform.org domain (the historical Ergo Foundation site). It
          covers Sigma-protocol proofs, wallet secret storage, and PoW
          validation as of December 2019.
        </p>
      </div>

      {/* Audit maturity matrix — what we can and cannot vouch for today */}
      <div className="mt-10 bg-neutral-900/50 border border-neutral-700 rounded-xl p-6">
        <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
          <Shield className="w-5 h-5 text-orange-400" /> Current Audit Coverage
        </h2>
        <p className="text-neutral-300 mb-4 text-sm">
          No current comprehensive audit covers every live dApp, wallet, bridge,
          and experimental agent SDK in the Ergo ecosystem. This matrix
          summarises what is and isn&apos;t under audit today.
        </p>
        <div tabIndex={0} className="overflow-x-auto scroll-shadow-x">
          <table className="w-full min-w-[560px] text-sm border border-neutral-700 rounded-lg">
            <thead className="bg-neutral-800/60 text-neutral-300">
              <tr>
                <th className="text-left px-3 py-2 font-semibold">Component</th>
                <th className="text-left px-3 py-2 font-semibold">Audit status</th>
                <th className="text-left px-3 py-2 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="text-neutral-300">
              <tr className="border-t border-neutral-700">
                <td className="px-3 py-2">Ergo node / protocol (2019 cryptography review)</td>
                <td className="px-3 py-2 text-green-400">Reviewed 2019</td>
                <td className="px-3 py-2">Sigma proofs, wallet, PoW validation. Historical — does not cover changes since.</td>
              </tr>
              <tr className="border-t border-neutral-700">
                <td className="px-3 py-2">Wallets (Nautilus, SAFEW, Ledger, Satergo, mobile)</td>
                <td className="px-3 py-2 text-yellow-400">Project-specific</td>
                <td className="px-3 py-2">Each wallet maintains its own audit/disclosure posture. Verify per-project before storing significant value.</td>
              </tr>
              <tr className="border-t border-neutral-700">
                <td className="px-3 py-2">Rosen Bridge</td>
                <td className="px-3 py-2 text-yellow-400">Project-specific</td>
                <td className="px-3 py-2">Bridge security is independent of Ergo node audits. Review Rosen&apos;s own publications.</td>
              </tr>
              <tr className="border-t border-neutral-700">
                <td className="px-3 py-2">Accord Protocol (testnet)</td>
                <td className="px-3 py-2 text-red-400">Not audited</td>
                <td className="px-3 py-2">Mainnet writes are gated by signed audit manifests. Testnet only until then.</td>
              </tr>
              <tr className="border-t border-neutral-700">
                <td className="px-3 py-2">ChainCash reference implementation</td>
                <td className="px-3 py-2 text-red-400">Not audited</td>
                <td className="px-3 py-2">Open-source prototype / research code. Not production-ready.</td>
              </tr>
              <tr className="border-t border-neutral-700">
                <td className="px-3 py-2">Agent SDKs (@accord-protocol/*, ergo-agent-* compatibility)</td>
                <td className="px-3 py-2 text-red-400">Not audited</td>
                <td className="px-3 py-2">Reference implementations. Pin versions and review code before mainnet integration.</td>
              </tr>
              <tr className="border-t border-neutral-700">
                <td className="px-3 py-2">Third-party dApps (DEXs, lending, NFT)</td>
                <td className="px-3 py-2 text-yellow-400">Project-specific</td>
                <td className="px-3 py-2">Each dApp publishes its own audits (or doesn&apos;t). Always check before committing funds.</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-neutral-400 mt-4">
          For coordinated security disclosures, follow the{" "}
          <Link href="/legal/security" className="text-orange-400 hover:text-orange-300 underline underline-offset-2">
            responsible disclosure policy
          </Link>
          . As of 2026-05-08 there are no published advisories on the public
          GitHub Security Advisories list — disclosures are handled privately
          until coordinated release.
        </p>
      </div>
    </div>
  );
} 