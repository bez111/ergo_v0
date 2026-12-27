import { ChevronLeft,Cpu,FileText,Network,Share2,Shield,Users } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { docsMetadata } from "@/lib/seo/docs-metadata";

export const metadata = docsMetadata("/docs/developers/infrastructure/node/protocol")

const sections = [
  {
    title: "Processing Algorithm",
    icon: Cpu,
    color: "text-cyan-400 bg-cyan-400/10",
    description: "The algorithm that processes Ergo modifiers. It applies to all security modes of the network, so every node handles data in the same way.",
    links: [
      { text: "Modifiers processing", href: "https://docs.ergoplatform.com/node/modifiers-processing/" },
      { text: "Security modes", href: "/docs/developers/infrastructure/node/modes" },
    ],
  },
  {
    title: "Validation Rules",
    icon: Shield,
    color: "text-orange-400 bg-orange-400/10",
    description: "The consensus-critical rules. They are mandatory for every node and ensure that all transactions and blocks adhere to the standards of the network.",
    links: [
      { text: "Validation rules", href: "https://docs.ergoplatform.com/node/modifiers-validation/" },
      { text: "Transactions", href: "/docs/developers/data-model-apis/composing" },
      { text: "Blocks", href: "https://docs.ergoplatform.com/dev/data-model/block/" },
    ],
  },
  {
    title: "P2P Protocol",
    icon: Network,
    color: "text-green-400 bg-green-400/10",
    description: "The peer-to-peer protocol of the Ergo network: how nodes communicate, share information and exchange data.",
    links: [{ text: "P2P protocol overview", href: "/docs/developers/infrastructure/node/protocol/p2p-protocol-overview" }],
  },
  {
    title: "Peer Management",
    icon: Users,
    color: "text-purple-400 bg-purple-400/10",
    description: "How nodes manage their peers: discovery, connection and disconnection.",
    links: [{ text: "Peer management", href: "/docs/developers/infrastructure/node/protocol/peer-management" }],
  },
];

export default function NodeProtocolPage() {
  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold bg-gradient-to-r from-orange-400 to-cyan-400 bg-clip-text text-transparent mb-4 leading-tight pb-1">
        Ergo Node Protocol
      </h1>
      <div className="mb-8">
        <Link
          href="/docs/developers/infrastructure/node"
          className="inline-flex items-center px-5 py-2 bg-orange-500 rounded-lg font-semibold text-black hover:bg-orange-600 transition hover:scale-[1.02]"
        >
          <ChevronLeft className="w-5 h-5 mr-2" /> Back to Node Overview
        </Link>
      </div>
      <p className="mb-6 text-lg text-gray-300">
        The Node Protocol section provides a comprehensive overview of the core operational aspects of the Ergo network. It covers the following key areas:
      </p>

      <div className="mb-12 space-y-3">
        {sections.map(({ title, icon: Icon, color, description, links }) => (
          <section key={title} className="rounded-xl border border-neutral-700 bg-neutral-900/50 p-4">
            <h2 className="mb-3 flex items-center gap-3 text-base font-bold text-cyan-300">
              <span className={`rounded-lg p-1.5 ${color}`}><Icon className="w-5 h-5" aria-hidden="true" /></span>
              {title}
            </h2>
            <p className="mb-3 text-sm leading-relaxed text-gray-300">{description}</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
              {links.map(({ text, href }) => (
                <li key={href}><Link href={href} className="text-cyan-400 underline underline-offset-2 hover:text-cyan-300">{text}</Link></li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {/* P2P Card */}
        <Link
          href="/docs/developers/infrastructure/node/protocol/p2p-protocol-overview"
          className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6 hover:border-neutral-600 hover:border-orange-400 transition-all duration-300 flex flex-col justify-between min-h-[200px] cursor-pointer group relative"
        >
          <div>
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <Share2 className="w-6 h-6 text-cyan-400" />
              P2P Protocol
            </h2>
            <p className="text-gray-300 leading-relaxed mb-4">
              How nodes communicate, share information, and maintain network connectivity in Ergo.
            </p>
          </div>
          <div className="text-cyan-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-3 right-3">
            Learn more
          </div>
        </Link>
        {/* EIPs Card */}
        <Link
          href="/docs/developers/infrastructure/node/protocol/eips"
          className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6 hover:border-neutral-600 hover:border-orange-400 transition-all duration-300 flex flex-col justify-between min-h-[200px] cursor-pointer group relative"
        >
          <div>
            <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
              <FileText className="w-6 h-6 text-orange-400" />
              EIPs
            </h2>
            <p className="text-gray-300 leading-relaxed mb-4">
              Ergo Improvement Proposals: standards and upgrades for the Ergo protocol and ecosystem.
            </p>
          </div>
          <div className="text-cyan-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-3 right-3">
            Learn more
          </div>
        </Link>
      </div>
    </div>
  );
} 