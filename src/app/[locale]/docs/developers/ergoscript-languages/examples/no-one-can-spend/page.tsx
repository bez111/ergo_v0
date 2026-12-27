/* eslint-disable react/no-unescaped-entities */
import { CodeBlock } from "@/components/ui/code-block";
import { docsMetadata } from "@/lib/seo/docs-metadata";
import { Link } from "@/i18n/navigation";
import { ArrowLeft,Lock } from "lucide-react";

export const metadata = docsMetadata("/docs/developers/ergoscript-languages/examples/no-one-can-spend")

export default function NoOneCanSpendPage() {
  return (
    <>
      <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-cyan-400 bg-clip-text text-transparent mb-4 leading-tight pb-1 flex items-center gap-3">
        <Lock className="w-10 h-10 text-red-400" />
        Unspendable Scripts (No-one-Can-Spend)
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
          On the other end of the spectrum from{' '}
          <Link href="/docs/developers/ergoscript-languages/examples/anyone-can-spend" className="text-cyan-400 hover:underline">
            anyone-can-spend.md
          </Link>, we have scripts that always evaluate to <code className="bg-neutral-800 px-1 rounded">false</code>, making the associated boxes permanently unspendable.
        </div>

        <div className="text-gray-300 mb-6">
          Here's an example of such a script:
        </div>

        <CodeBlock className="mb-6 border border-neutral-700" language="scala">{`true && false`}</CodeBlock>

        <div className="text-gray-300 mb-6 max-w-3xl">
          This script maps to the{' '}
          <a href="https://wallet.plutomonkey.com/p2s/?source=dHJ1ZSAmJiBmYWxzZQ==" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">
            address
          </a>{' '}
          <code className="bg-neutral-800 px-1 rounded">2fp75qcgMrTNR2vuLhiJYQtKb1RoSw5H1U7tMKestmzrA2SzfYM1</code>. Any funds sent to this address will be permanently locked and unspendable.
        </div>

        <div className="text-gray-300 mb-6 max-w-3xl">
          However, in Ergo's system, such boxes may eventually be removed from the UTXO set through a process called "storage rent" or "garbage collection." This mechanism prevents the blockchain from being cluttered with unspendable boxes.
        </div>
      </div>
    </>
  );
} 