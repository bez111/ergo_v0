import { CodeBlock } from "@/components/ui/code-block";
import { docsMetadata } from "@/lib/seo/docs-metadata";
import { Link } from "@/i18n/navigation";
import { ArrowLeft,Settings } from "lucide-react";

export const metadata = docsMetadata("/docs/developers/ergoscript-languages/examples/context-variables")

export default function ContextVariablesPage() {
  return (
    <>
      <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-cyan-400 bg-clip-text text-transparent mb-4 leading-tight pb-1 flex items-center gap-3">
        <Settings className="w-10 h-10 text-cyan-400" />
        Leveraging Context Variables in ErgoScript
      </h1>
      
      <div className="mb-6">
        <Link
          href="/docs/developers/ergoscript-languages/examples"
          className="inline-flex items-center px-5 py-2 bg-cyan-500 rounded-xl font-semibold text-black hover:bg-cyan-600 transition-transform hover:scale-105"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Examples
        </Link>
      </div>

      <div className="space-y-6">
        <div className="text-gray-300 mb-6 max-w-3xl">
          Context-dependent predicates add an extra layer of flexibility to ErgoScript contracts. Consider the following script that can be spent by anyone, but only if the current block height is less than 4,000,000:
        </div>

        <CodeBlock className="mb-6 border border-neutral-700" language="scala">{`HEIGHT < 4000000`}</CodeBlock>

        <div className="text-gray-300 mb-6 max-w-3xl">
          This script maps to the{' '}
          <a href="https://wallet.plutomonkey.com/p2s/?source=SEVJR0hUID4gNDAwMDAwMA==" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
            address
          </a>{' '}
          <code className="bg-neutral-800 px-1 rounded">2Z4YBkDsDvQj8BX7xiySFewjitqp2ge9c99jfes2whbtKitZTxdBYqbrVZUvZvKv6aqn9by4kp3LE1c26LCyosFnVnki6rKyTNwYX</code>.
        </div>

        <div className="text-gray-300 mb-6 max-w-3xl">
          Beyond <code className="bg-neutral-800 px-1 rounded">HEIGHT</code>, there are other context variables available such as <code className="bg-neutral-800 px-1 rounded">OUTPUTS</code>, <code className="bg-neutral-800 px-1 rounded">INPUTS</code>, and <code className="bg-neutral-800 px-1 rounded">minerPubKey</code>.
        </div>
      </div>
    </>
  );
} 