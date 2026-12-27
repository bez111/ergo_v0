import { docsMetadata } from "@/lib/seo/docs-metadata";
import { Link } from "@/i18n/navigation";
import { ArrowLeft } from "lucide-react";

export const metadata = docsMetadata("/docs/developers/tooling/mobile/ios")

interface IosCardItem {
  title: string;
  content?: string;
  url: string;
}

const platformCards = [
  {
    title: "AppKit",
    content: "A library for polyglot development of Ergo Applications",
    url: "/docs/developers/tooling/frameworks/appkit"
  },
  {
    title: "Mosaik",
    content: "UI system for dApps",
    url: "/docs/developers/tooling/mosaik"
  },
  {
    title: "sigma-rust",
    content: "iOS bindings are implemented in sigma-rust",
    url: "/docs/developers/tooling/sigma-rust"
  }
];

const gettingStartedCards = [
  {
    title: "📕 DeCo Intro Lessons: Build a mobile app on Android or iOS",
    url: "https://www.youtube.com/watch?v=qR0_k7VH6KI&list=PLopsKGshj0B4BpMoSMh5hQk8gVfWk-si6"
  }
];

function CardGrid({ items }: { items: IosCardItem[] }) {
  return (
    <div className="grid md:grid-cols-2 gap-6 mb-8">
      {items.map((item) => (
        <Link
          key={item.title}
          href={item.url}
          className="bg-neutral-900/50 border border-neutral-700 rounded-xl p-6 hover:border-neutral-600 hover:border-orange-400 transition-all duration-300 flex flex-col justify-between min-h-[140px] cursor-pointer group relative"
        >
          <div>
            <h3 className="text-xl font-bold mb-2 flex items-center gap-2">
              {item.title}
            </h3>
            {item.content && <p className="text-gray-300 leading-relaxed mb-2">{item.content}</p>}
          </div>
          <div className="text-cyan-400 font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200 absolute bottom-3 right-3 hover:underline">
            Learn more
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function IOSPage() {
  return (
    <>
      <h1 className="text-4xl font-bold bg-gradient-to-r from-orange-400 to-cyan-400 bg-clip-text text-transparent mb-4 leading-tight pb-1">iOS</h1>
      <div className="mb-6">
        <Link href="/docs/developers/tooling/mobile" className="inline-flex items-center px-5 py-2 bg-cyan-500 rounded-xl font-semibold text-black hover:bg-cyan-600 transition-transform hover:scale-105">
          <ArrowLeft className="w-5 h-5 mr-2" />Back
        </Link>
      </div>
      <p className="text-lg text-gray-300 mb-8">You want to develop with Java/Kotlin/Scala and run on iOS.</p>
      <h2 className="text-2xl font-bold text-cyan-400 mb-4">Platforms</h2>
      <CardGrid items={platformCards} />
      <h2 className="text-2xl font-bold text-cyan-400 mb-4">Getting Started</h2>
      <CardGrid items={gettingStartedCards} />
    </>
  );
} 