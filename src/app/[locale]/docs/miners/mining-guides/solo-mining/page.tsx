/* eslint-disable react/no-unescaped-entities */

import { CodeBlock } from "@/components/ui/code-block";
import { networkMetrics } from "@/lib/network-metrics";
import { MiningCalculator } from "./mining-calculator";
import {
Server,ExternalLink,
ArrowLeft,
CheckCircle,
AlertTriangle,
ChevronRight,
Target,
Users,
Terminal,
BarChart3,
Database,
HelpCircle,Key,
Wallet,BookOpen
} from 'lucide-react';
import { Link } from "@/i18n/navigation";
import { docsMetadata } from "@/lib/seo/docs-metadata";

export const metadata = docsMetadata("/docs/miners/mining-guides/solo-mining")

export default function SoloMiningPage() {
  return (
    <>
      {/* Hero Section */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent mb-4 leading-tight pb-1">
          Solo Mining
        </h1>
        <p className="text-xl text-gray-400 mb-6">
          Solo mining is a method where you mine Ergo independently, without joining a mining pool. This approach can be more rewarding if you have significant mining power, but it also comes with higher variance in rewards.
        </p>
        <div className="flex flex-wrap gap-4">
          <a
            href="https://miningpoolstats.stream/ergo"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-6 py-3 bg-neutral-800 rounded-xl font-semibold text-white hover:bg-neutral-700"
          >
            <BarChart3 className="w-5 h-5 mr-2" /> Pool Stats
          </a>
          <Link
            href="/docs/miners/mining-guides"
            className="inline-flex items-center px-6 py-3 bg-neutral-800 rounded-xl font-semibold text-white hover:bg-neutral-700"
          >
            <ArrowLeft className="w-5 h-5 mr-2" /> Back to Mining Guides
          </Link>
        </div>
      </div>

      {/* Decision Section */}
      <div className="bg-purple-400/10 border border-purple-400/20 rounded-xl p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Target className="w-6 h-6 text-purple-400" /> Before You Start
        </h2>
        <p className="text-gray-300 mb-6">
          Before you decide to solo mine, you might want to use the calculator below to evaluate if solo mining is the right choice for you. If you decide to proceed with solo mining, you have two options:
        </p>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-400" /> Option 1: Use a Mining Pool's Solo Port
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              Some mining pools offer a solo port for miners who prefer to work independently. You can find a list of such pools on Mining Pool Stats.
            </p>
            <div className="flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>Easier setup</span>
            </div>
            <div className="flex items-center gap-2 text-green-400 text-sm mt-2">
              <CheckCircle className="w-4 h-4" />
              <span>No node management</span>
            </div>
          </div>

          <div className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Server className="w-5 h-5 text-purple-400" /> Option 2: Host Your Own Pool
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              If you prefer to have complete control over your mining process, you can set up and host your own mining pool.
            </p>
            <div className="flex items-center gap-2 text-green-400 text-sm">
              <CheckCircle className="w-4 h-4" />
              <span>Complete control</span>
            </div>
            <div className="flex items-center gap-2 text-green-400 text-sm mt-2">
              <CheckCircle className="w-4 h-4" />
              <span>No third parties</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mining Calculator */}
      <MiningCalculator networkHashrate={networkMetrics.hashrate.value} blockReward={networkMetrics.blockReward.value} />

      {/* EIP-27 Warning */}
      <div className="bg-yellow-400/10 border border-yellow-400/20 rounded-xl p-6 mb-8">
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-yellow-400" /> Remember EIP-27!
        </h3>
        <p className="text-gray-300">
          To be able to spend any ERG mined via the reference client, you will need to include the EIP27 rules in your <code className="bg-black/50 px-2 py-1 rounded text-green-400">ergo.conf</code>. See the configuration section below for more information.
        </p>
      </div>

      {/* Solo Node Configuration */}
      <div className="bg-orange-400/10 border border-orange-400/20 rounded-xl p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Terminal className="w-6 h-6 text-orange-400" /> Solo Node Configuration
        </h2>
        <p className="text-gray-300 mb-6">
          To be able to spend any ERG mined this way, you will need to include the EIP27 rules in your <code className="bg-black/50 px-2 py-1 rounded text-green-400">ergo.conf</code> file which you run with the <code className="bg-black/50 px-2 py-1 rounded text-green-400">.jar</code> as such:
        </p>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">Run Command</h3>
            <CodeBlock language="bash">
{`java -Xmx4g -jar ergo-<version>.jar --mainnet -c ergo.conf`}
            </CodeBlock>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">ergo.conf Configuration</h3>
            <CodeBlock language="bash">
{`ergo {
  node {
    mining = true
  }
  chain {
    reemission {
      checkReemissionRules = true
    }
  }
  wallet {
    checkEIP27 = true
  }
}

scorex {
  restApi {
    ## Hex-encoded Blake2b256 hash of an API key. 
    ## Should be 64-chars long Base16 string.
    ## below is the hash of the string 'hello'
    ## replace with your actual hash generated from within swagger. 
    apiKeyHash = "324dcf027dd4a30a932c441f365a25e86b173defa4b8e58948253471b81b72cf"
  }
}`}
            </CodeBlock>
          </div>

          <p className="text-gray-400 text-sm">
            You'll then either want to use the <Link href="/docs/miners/mining-guides/solo-mining/stratum" className="text-blue-400 hover:text-blue-300">Ergo Stratum</Link> mining server or <Link href="/docs/miners/mining-guides/solo-mining/miningcore" className="text-purple-400 hover:text-purple-300">Mining Core</Link>.
          </p>
        </div>
      </div>

      {/* Resources Section */}
      <div className="bg-blue-400/10 border border-blue-400/20 rounded-xl p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-blue-400" /> Resources
        </h2>
        <ul className="space-y-3">
          <li>
            <a href="https://www.youtube.com/watch?v=_1M8dGpfKjU" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
              <ExternalLink className="w-4 h-4 text-blue-400" />
              Ergo Node + Stratum Server mining tutorial
            </a>
          </li>
          <li>
            <a href="https://www.youtube.com/watch?v=ubov4oweA20" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
              <ExternalLink className="w-4 h-4 text-blue-400" />
              Youtube: Mine Ergo from your own Node
            </a>
          </li>
          <li>
            <a href="https://www.ergoforum.org/t/q-a-on-mining-for-pool-operators-and-solo-miners/587" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors">
              <ExternalLink className="w-4 h-4 text-blue-400" />
              ErgoForum: Q&A on mining (for pool operators and solo miner)
            </a>
          </li>
        </ul>
      </div>

      {/* Spending Mining Rewards */}
      <div className="bg-green-400/10 border border-green-400/20 rounded-xl p-6 mb-8">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Wallet className="w-6 h-6 text-green-400" /> Spending Mining Rewards
        </h2>
        
        <div className="bg-yellow-400/10 border border-yellow-400/20 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5" />
            <div>
              <h3 className="font-semibold text-yellow-300 mb-1">Keep in mind</h3>
              <p className="text-yellow-100 text-sm">
                Please note this page contains information that pre-dates EIP-27.
              </p>
            </div>
          </div>
        </div>

        <p className="text-gray-300 mb-6">
          This section guides miners on how to withdraw funds they have mined. Many users have launched both a node and a miner, with the miner's <code className="bg-black/50 px-2 py-1 rounded text-green-400">pubkeyHex</code> embedded in the node's configuration.
        </p>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Key className="w-5 h-5 text-green-400" /> Keys Overview
            </h3>
            <div className="space-y-3 text-gray-400 text-sm">
              <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">1. Base16-encoded raw public key</h4>
                <p>Mining software and mining support in the node use this format, represented as a serialized point on an elliptic curve.</p>
              </div>
              <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">2. Pay-To-Public-Key (P2PK) addresses</h4>
                <p>These addresses are displayed in the node wallet and start with "9." They include the elliptic curve point, network prefix and a checksum.</p>
              </div>
              <div className="bg-neutral-900/50 border border-neutral-700 rounded-lg p-4">
                <h4 className="font-semibold text-white mb-2">3. Mining/rewardAddress API method</h4>
                <p>Displays a special encoded script used to pay a miner, such as <code className="bg-black/50 px-2 py-1 rounded text-green-400">88dhgzEuTXaSfKEbxfa6vghvEGdBH39sn9h7As2Y2Z6SGd8bKXCXmRLY5JtU4g4RYBP4WcZWb3JwjXDK</code></p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Viewing Your Balance and Withdrawing Funds</h3>
            <p className="text-gray-400 text-sm mb-4">
              After initializing your wallet, you may not see the mined coins if the initialization occurred after the corresponding blocks were mined. The node does not scan blocks retrospectively; it only scans new blocks after initialization.
            </p>
            <Link href="/docs/miners/mining-guides/solo-mining/withdraw" className="mt-3 inline-flex items-center gap-1 text-green-400 underline underline-offset-2 hover:text-green-300">
              Withdraw step by step <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="grid md:grid-cols-2 gap-6">
        <Link
          href="/docs/miners/mining-guides/solo-mining/stratum"
          className="group bg-neutral-900/50 border border-neutral-700 hover:border-cyan-600/50 rounded-xl p-6 transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <Terminal className="w-8 h-8 text-cyan-400" />
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-cyan-400 transition-colors" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Ergo Stratum</h3>
          <p className="text-gray-400 text-sm">Official Ergo stratum server implementation</p>
        </Link>

        <Link
          href="/docs/miners/mining-guides/solo-mining/miningcore"
          className="group bg-neutral-900/50 border border-neutral-700 hover:border-purple-600/50 rounded-xl p-6 transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <Database className="w-8 h-8 text-purple-400" />
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-purple-400 transition-colors" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Mining Core</h3>
          <p className="text-gray-400 text-sm">Multi-currency mining pool/stratum software</p>
        </Link>

        <Link
          href="/docs/miners/mining-guides/solo-mining/faq"
          className="group bg-neutral-900/50 border border-neutral-700 hover:border-purple-600/50 rounded-xl p-6 transition-all"
        >
          <div className="flex items-center justify-between mb-4">
            <HelpCircle className="w-8 h-8 text-purple-400" />
            <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-purple-400 transition-colors" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Solo Mining FAQ</h3>
          <p className="text-gray-400 text-sm">Locked rewards, reward addresses and the mining API</p>
        </Link>
      </div>
    </>
  );
} 