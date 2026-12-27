"use client"

import { useTranslations } from "next-intl"

import dynamic from "next/dynamic"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { loader, type BeforeMount, type OnMount } from "@monaco-editor/react"
import { Network } from "@fleet-sdk/core"
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Download,
  FileCode2,
  Loader2,
  Play,
  RotateCcw,
  ShieldCheck,
  TerminalSquare,
} from "lucide-react"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { Link } from "@/i18n/navigation"
import { cn } from "@/lib/utils"
import { version } from "@/lib/version"

const MonacoEditor = dynamic(() => import("@monaco-editor/react").then((mod) => mod.default), {
  ssr: false,
  loading: function LoadingEditor() {
    const tr = useTranslations("developerTools.playground")
    return (
    <div className="flex h-[560px] min-h-[420px] items-center justify-center bg-black/40 text-sm text-neutral-400">
      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
      {tr("preparingEditor")}
    </div>
    )
  },
})

// The AMD entrypoint has a stable filename but imports build-specific assets.
const monacoLoaderConfig = {
  paths: { vs: "/monaco/vs" },
  urlArgs: "build=" + encodeURIComponent(version.monaco),
}
loader.config(monacoLoaderConfig)

const STORAGE_KEY = "ergoscript-playground-v1"
/** What the visitor has written, kept aside while an example is open. */
const DRAFT_KEY = "ergoscript-playground-draft"

type PlaygroundNetwork = "mainnet" | "testnet"
type OutputTab = "tree" | "address" | "sigma"

interface Example {
  id: string
  label: string
  source: string
}

interface ConstantRow {
  index: number
  type: string
  value: string
  encoded: string
}

interface CompileResult {
  address: string
  compiledAt: string
  constants: ConstantRow[]
  compiler: string
  ergoTreeHex: string
  fleetAddress: string
  network: PlaygroundNetwork
  prettyTree: string
  sigmaAddress?: string
  sigmaError?: string
  templateHex: string
}

const EXAMPLES: Example[] = [
  {
    id: "anyone-can-spend",
    label: "anyoneCanSpend",
    source: `{ sigmaProp(true) }`,
  },
  {
    id: "height-lock",
    label: "heightLock",
    source: `{
  val deadline = 1500000
  sigmaProp(HEIGHT > deadline && SELF.value >= 1000000L)
}`,
  },
  {
    id: "output-guard",
    label: "outputGuard",
    source: `{ sigmaProp(OUTPUTS.size > 0 && OUTPUTS(0).value >= 1000000L) }`,
  },
  {
    id: "threshold-shape",
    label: "thresholdShape",
    source: `{ sigmaProp(allOf(Coll(HEIGHT > 1000, OUTPUTS.size > 0))) }`,
  },
]

interface PlaygroundInputs {
  source: string
  constantsJson: string
  network: PlaygroundNetwork
}

const DEFAULT_INPUTS: PlaygroundInputs = { source: EXAMPLES[1].source, constantsJson: "", network: "testnet" }

/** Reads saved input. A blocked storage area or a malformed record must not prevent editing. */
function read(key: string): PlaygroundInputs | null {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null") as Partial<PlaygroundInputs> | null
    if (!saved) return null
    return {
      source: typeof saved.source === "string" ? saved.source : DEFAULT_INPUTS.source,
      constantsJson: typeof saved.constantsJson === "string" ? saved.constantsJson : DEFAULT_INPUTS.constantsJson,
      network: saved.network === "mainnet" ? "mainnet" : "testnet",
    }
  } catch {
    return null
  }
}

function write(key: string, inputs: PlaygroundInputs | null) {
  try {
    if (inputs) localStorage.setItem(key, JSON.stringify(inputs))
    else localStorage.removeItem(key)
  } catch {
    /* The editor works without storage, it only forgets. */
  }
}

type Compilation =
  | { inputs: PlaygroundInputs; status: "running" }
  | { inputs: PlaygroundInputs; status: "success"; result: CompileResult }
  | { inputs: PlaygroundInputs; status: "error"; message: string }

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
}

function errorMessage(error: unknown, tr: ReturnType<typeof useTranslations>): string {
  if (error instanceof Error) return error.message || error.name
  if (typeof error === "string") return error
  return tr("unknownCompilerError")
}

function parseConstantsMap(raw: string, tr: ReturnType<typeof useTranslations>): Record<string, string> {
  const trimmed = raw.trim()
  if (!trimmed) return {}

  let parsed: unknown
  try {
    parsed = JSON.parse(trimmed)
  } catch {
    throw new Error(tr("invalidJson"))
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(tr("constantsMustBeAJSONObject"))
  }

  for (const [key, value] of Object.entries(parsed)) {
    if (typeof value !== "string") {
      throw new Error(tr("constantHex", { name: key }))
    }
  }

  return parsed as Record<string, string>
}

function configureMonaco(monaco: Parameters<BeforeMount>[0]) {
  if (!monaco.languages.getLanguages().some((language: { id: string }) => language.id === "ergoscript")) {
    monaco.languages.register({ id: "ergoscript" })
  }

  monaco.languages.setMonarchTokensProvider("ergoscript", {
    defaultToken: "",
    tokenPostfix: ".ergoscript",
    keywords: [
      "allOf",
      "anyOf",
      "atLeast",
      "blake2b256",
      "Coll",
      "else",
      "false",
      "HEIGHT",
      "if",
      "INPUTS",
      "OUTPUTS",
      "PK",
      "SELF",
      "sigmaProp",
      "true",
      "val",
    ],
    typeKeywords: [
      "AvlTree",
      "BigInt",
      "Boolean",
      "Box",
      "Byte",
      "Coll",
      "GroupElement",
      "Int",
      "Long",
      "SigmaProp",
    ],
    operators: ["&&", "||", "!", "==", "!=", ">", ">=", "<", "<=", "+", "-", "*", "/", "%"],
    symbols: /[=><!~?:&|+\-*/%]+/,
    tokenizer: {
      root: [
        [/[a-zA-Z_$][\w$]*/, { cases: { "@keywords": "keyword", "@typeKeywords": "type", "@default": "identifier" } }],
        [/[{}()[\]]/, "@brackets"],
        [/[<>](?!@symbols)/, "@brackets"],
        [/\d+L?/, "number"],
        [/0x[0-9a-fA-F]+/, "number.hex"],
        [/\/\/.*$/, "comment"],
        [/\/\*/, "comment", "@comment"],
        [/"/, "string", "@string"],
        [/[&|!~=<>+\-*/%]+/, "operator"],
      ],
      comment: [
        [/[^/*]+/, "comment"],
        [/\*\//, "comment", "@pop"],
        [/[/*]/, "comment"],
      ],
      string: [
        [/[^\\"]+/, "string"],
        [/\\./, "string.escape"],
        [/"/, "string", "@pop"],
      ],
    },
  })

  monaco.editor.defineTheme("ergo-playground", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "f97316", fontStyle: "bold" },
      { token: "type", foreground: "38bdf8" },
      { token: "number", foreground: "facc15" },
      { token: "string", foreground: "86efac" },
      { token: "comment", foreground: "737373", fontStyle: "italic" },
      { token: "operator", foreground: "fb923c" },
    ],
    colors: {
      "editor.background": "#050505",
      "editor.foreground": "#e5e5e5",
      "editor.lineHighlightBackground": "#1c1917",
      "editorLineNumber.foreground": "#57534e",
      "editorCursor.foreground": "#fb923c",
      "editor.selectionBackground": "#7c2d1233",
      "editorGutter.background": "#050505",
    },
  })
}

async function compileSource(source: string, network: PlaygroundNetwork, constantsJson: string, tr: ReturnType<typeof useTranslations>): Promise<CompileResult> {
  const [{ compile }, wasm] = await Promise.all([
    import("@fleet-sdk/compiler"),
    import("ergo-lib-wasm-browser"),
  ])
  const map = parseConstantsMap(constantsJson, tr)
  const tree = compile(source, {
    network,
    version: 1,
    segregateConstants: true,
    map,
  })
  const ergoTreeHex = tree.toHex()
  const fleetNetwork = network === "mainnet" ? Network.Mainnet : Network.Testnet
  const fleetAddress = tree.toAddress(fleetNetwork).toString()

  const constants: ConstantRow[] = []
  let sigmaAddress: string | undefined
  let sigmaError: string | undefined
  let prettyTree = ""
  let templateHex = ""

  try {
    const wasmTree = wasm.ErgoTree.from_base16_bytes(ergoTreeHex)
    try {
      prettyTree = wasmTree.pretty_print()
      templateHex = bytesToHex(wasmTree.template_bytes())
      const constantsLength = wasmTree.constants_len()

      for (let index = 0; index < constantsLength; index += 1) {
        const constant = wasmTree.get_constant(index)
        if (!constant) continue
        try {
          constants.push({
            index,
            type: constant.dbg_tpe(),
            value: constant.dbg_inner(),
            encoded: constant.encode_to_base16(),
          })
        } finally {
          constant.free()
        }
      }

      const address = wasm.Address.recreate_from_ergo_tree(wasmTree)
      try {
        sigmaAddress = address.to_base58(network === "mainnet" ? wasm.NetworkPrefix.Mainnet : wasm.NetworkPrefix.Testnet)
      } finally {
        address.free()
      }
    } finally {
      wasmTree.free()
    }
  } catch (error) {
    sigmaError = errorMessage(error, tr)
  }

  return {
    address: sigmaAddress || fleetAddress,
    compiledAt: new Date().toISOString(),
    constants,
    compiler: "@fleet-sdk/compiler 0.12 + ergo-lib-wasm-browser 0.28",
    ergoTreeHex,
    fleetAddress,
    network,
    prettyTree,
    sigmaAddress,
    sigmaError,
    templateHex,
  }
}

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(value)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1300)
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-neutral-300 transition hover:border-orange-400/50 hover:text-orange-300"
      title={label}
      aria-label={label}
    >
      {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4" />}
    </button>
  )
}

function FieldRow({ label, value, mono = true }: { label: string; value: string; mono?: boolean }) {
  const tr = useTranslations("developerTools.playground")
  return (
    <div className="grid gap-2 border-b border-white/10 py-3 last:border-b-0 sm:grid-cols-[118px_minmax(0,1fr)_40px] sm:items-center">
      <div className="text-xs uppercase tracking-[0.18em] text-neutral-400">{label}</div>
      <div className={cn("min-w-0 break-all text-sm text-neutral-200", mono && "font-mono")}>{value}</div>
      <CopyButton value={value} label={tr("copyField", { name: label })} />
    </div>
  )
}

function StatusPill({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium",
        ok
          ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200"
          : "border-amber-400/30 bg-amber-400/10 text-amber-200",
      )}
    >
      {ok ? <ShieldCheck className="h-3.5 w-3.5" /> : <AlertTriangle className="h-3.5 w-3.5" />}
      {children}
    </span>
  )
}

export function ErgoScriptPlaygroundClient({ jobContract }: {
  /** The contract of examples/pay-on-acceptance. */
  jobContract: string
}) {
  const tr = useTranslations("developerTools.playground")
  const [examples] = useState<Example[]>(() => [{ id: "pay-on-acceptance", label: "payOnAcceptance", source: jobContract }, ...EXAMPLES])
  const [inputs, setInputs] = useState<PlaygroundInputs | null>(null)
  const [draft, setDraft] = useState<PlaygroundInputs | null>(null)
  const { source, constantsJson, network } = inputs ?? DEFAULT_INPUTS
  const [compilation, setCompilation] = useState<Compilation | null>(null)
  const [outputTab, setOutputTab] = useState<OutputTab>("tree")
  const activeRequest = useRef<symbol | null>(null)
  const scheduled = useRef<number | undefined>(undefined)
  const selectedExample = examples.find(example => example.source === source)?.id ?? ""

  // A result belongs to the exact input snapshot that the compiler received.
  const current = compilation?.inputs === inputs ? compilation : null
  const result = current?.status === "success" ? current.result : null
  const error = current?.status === "error" ? current.message : null
  const running = current?.status === "running"

  const keep = useCallback((own: PlaygroundInputs | null) => {
    setDraft(own)
    write(DRAFT_KEY, own)
  }, [])

  /** An example or an empty editor can be replaced at any time, everything else is the visitor's work. */
  const isOwnWork = useCallback((candidate: PlaygroundInputs) => (
    Boolean(candidate.source.trim()) && !examples.some(example => example.source === candidate.source)
  ), [examples])

  useEffect(() => {
    const restored = read(STORAGE_KEY) ?? DEFAULT_INPUTS
    // Links such as "?example=pay-on-acceptance" open an example. A reload then shows what was made of it.
    const asked = examples.find(example => example.id === new URLSearchParams(window.location.search).get("example"))
    if (!asked) {
      setDraft(read(DRAFT_KEY))
      setInputs(restored)
      return
    }
    window.history.replaceState(window.history.state, "", window.location.pathname)
    if (isOwnWork(restored)) keep(restored)
    else setDraft(read(DRAFT_KEY))
    setInputs({ source: asked.source, constantsJson: "", network: restored.network })
  }, [examples, isOwnWork, keep])

  useEffect(() => {
    if (inputs) write(STORAGE_KEY, inputs)
  }, [inputs])

  const runCompile = useCallback(async () => {
    if (!inputs) return
    window.clearTimeout(scheduled.current)
    const request = Symbol()
    activeRequest.current = request
    setCompilation({ inputs, status: "running" })

    try {
      const output = await compileSource(inputs.source, inputs.network, inputs.constantsJson, tr)
      if (activeRequest.current !== request) return
      setCompilation({ inputs, status: "success", result: output })
      setOutputTab("tree")
    } catch (compileError) {
      if (activeRequest.current !== request) return
      setCompilation({ inputs, status: "error", message: errorMessage(compileError, tr) })
    }
  }, [inputs, tr])

  useEffect(() => {
    if (!inputs) return
    scheduled.current = window.setTimeout(() => void runCompile(), 450)
    return () => {
      window.clearTimeout(scheduled.current)
      activeRequest.current = null
    }
  }, [inputs, runCompile])

  const edit = (patch: Partial<PlaygroundInputs>) => {
    if (!inputs) return
    const next = { ...inputs, ...patch }
    if (
      next.source === inputs.source &&
      next.constantsJson === inputs.constantsJson &&
      next.network === inputs.network
    ) return

    activeRequest.current = null
    window.clearTimeout(scheduled.current)
    setInputs(previous => previous && { ...previous, ...patch })
  }

  const selectExample = (id: string) => {
    const example = examples.find(item => item.id === id)
    if (!example || !inputs) return
    if (isOwnWork(inputs)) keep(inputs)
    edit({ source: example.source, constantsJson: "" })
  }

  const openDraft = () => {
    if (!draft || !inputs) return
    keep(isOwnWork(inputs) ? inputs : null)
    edit(draft)
  }

  const download = () => {
    if (!current || current.status !== "success") return
    const { source, constantsJson } = current.inputs
    const constants: unknown = constantsJson.trim() ? JSON.parse(constantsJson) : {}
    const payload = JSON.stringify({ source, constants, result: current.result }, null, 2)
    const blob = new Blob([payload], { type: "application/json" })
    const href = URL.createObjectURL(blob)
    const anchor = document.createElement("a")
    anchor.href = href
    anchor.download = "ergoscript-playground-result.json"
    anchor.click()
    URL.revokeObjectURL(href)
  }

  const handleEditorMount: OnMount = (editor) => {
    editor.focus()
  }

  const outputValue = useMemo(() => {
    if (!result) return ""
    if (outputTab === "address") {
      return [
        `network: ${result.network}`,
        `p2s_address: ${result.address}`,
        `fleet_address: ${result.fleetAddress}`,
        `sigma_rust_address: ${result.sigmaAddress ?? "unavailable"}`,
      ].join("\n")
    }
    if (outputTab === "sigma") {
      return [
        result.prettyTree ? `pretty_tree:\n${result.prettyTree}` : `pretty_tree: ${tr("unavailable")}`,
        "",
        `template_bytes: ${result.templateHex || tr("unavailable")}`,
        "",
        `constants:\n${JSON.stringify(result.constants, null, 2)}`,
      ].join("\n")
    }

    return result.ergoTreeHex
  }, [outputTab, result, tr])

  const hasCleanSigmaPass = Boolean(result?.sigmaAddress && result.sigmaAddress === result.fleetAddress)

  return (
    <BackgroundWrapper>
      <div className="container mx-auto max-w-7xl px-4 pb-16 pt-8">
        <Breadcrumbs
          items={[
            { name: tr("build"), href: "/build/agent-payments" },
            { name: tr("ergoScriptPlayground"), href: "/build/playground" },
          ]}
          className="mb-6"
        />

        <section className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-orange-500/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.22em] text-orange-200">
              <TerminalSquare className="h-3.5 w-3.5" />
              {tr("browserCompiler")}
            </div>
            <h1 className="text-3xl font-semibold tracking-normal text-white md:text-5xl">{tr("ergoScriptPlayground")}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="relative">
              <span className="sr-only">{tr("example")}</span>
              <select
                value={selectedExample}
                disabled={!inputs}
                onChange={(event) => selectExample(event.target.value)}
                className="h-10 appearance-none rounded-md border border-white/10 bg-black/60 pl-3 pr-9 text-sm text-neutral-100 outline-none transition hover:border-orange-400/50 focus:border-orange-400"
              >
                {!selectedExample && <option disabled value="">{tr("example")}</option>}
                {examples.map((example) => (
                  <option key={example.id} value={example.id}>
                    {tr(example.label)}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-neutral-400" />
            </label>

            <div className="inline-grid h-10 grid-cols-2 rounded-md border border-white/10 bg-black/60 p-1">
              {(["testnet", "mainnet"] as const).map((item) => (
                <button
                  key={tr(`networkNames.${item}`)}
                  type="button"
                  disabled={!inputs}
                  onClick={() => edit({ network: item })}
                  className={cn(
                    "rounded px-3 text-xs font-medium uppercase tracking-[0.16em] transition",
                    network === item ? "bg-orange-500 text-black" : "text-neutral-400 hover:text-neutral-100",
                  )}
                >
                  {tr(`networkNames.${item}`)}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={!inputs}
              onClick={() => {
                if (inputs && isOwnWork(inputs)) keep(inputs)
                edit(DEFAULT_INPUTS)
              }}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-neutral-300 transition hover:border-orange-400/50 hover:text-orange-300"
              title={tr("reset")}
              aria-label={tr("reset")}
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={download}
              disabled={!result}
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] text-neutral-300 transition hover:border-orange-400/50 hover:text-orange-300 disabled:cursor-not-allowed disabled:opacity-40"
              title={tr("downloadJSON")}
              aria-label={tr("downloadJSON")}
            >
              <Download className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={runCompile}
              disabled={!inputs || running}
              className="inline-flex h-10 items-center gap-2 rounded-md bg-orange-500 px-4 text-sm font-semibold text-black transition hover:bg-orange-400 disabled:cursor-wait disabled:opacity-70"
            >
              {running ? <Loader2 className="h-4 w-4 animate-spin" /> : <Play className="h-4 w-4" />}
              {tr("compile")}
            </button>
          </div>
        </section>

        {draft && (
          <p role="status" className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border border-orange-400/30 bg-orange-500/10 px-4 py-2 text-sm text-neutral-200">
            {tr("draftKept")}
            <button type="button" onClick={openDraft} className="min-h-11 font-semibold text-orange-300 underline underline-offset-4 hover:text-orange-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-300">
              {tr("backToDraft")}
            </button>
          </p>
        )}

        <section className="grid gap-4 xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.65fr)]">
          <div className="overflow-hidden rounded-lg border border-white/10 bg-black/50 shadow-2xl shadow-black/30">
            <div className="flex h-11 items-center justify-between border-b border-white/10 bg-neutral-950 px-4">
              <div className="flex items-center gap-2 text-sm text-neutral-300">
                <FileCode2 className="h-4 w-4 text-orange-300" />
                <span className="font-mono">contract.es</span>
              </div>
              <div className="text-xs uppercase tracking-[0.18em] text-neutral-400">{tr("characterCount", { count: source.length })}</div>
            </div>
            <MonacoEditor
              height="620px"
              language="ergoscript"
              theme="ergo-playground"
              value={source}
              beforeMount={configureMonaco}
              onMount={handleEditorMount}
              onChange={(value) => edit({ source: value ?? "" })}
              options={{
                ariaLabel: tr("editorInput"),
                readOnly: !inputs,
                automaticLayout: true,
                minimap: { enabled: false },
                fontSize: 14,
                fontLigatures: true,
                lineNumbersMinChars: 3,
                padding: { top: 18, bottom: 18 },
                scrollBeyondLastLine: false,
                tabSize: 2,
                wordWrap: "on",
              }}
            />
          </div>

          <div className="grid gap-4">
            <div className="rounded-lg border border-white/10 bg-black/50 p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-neutral-300">{tr("status")}</h2>
                {running ? (
                  <StatusPill ok={false}>{tr("compiling")}</StatusPill>
                ) : error ? (
                  <StatusPill ok={false}>{tr("blocked")}</StatusPill>
                ) : result ? (
                  <StatusPill ok={hasCleanSigmaPass}>{tr("compiled")}</StatusPill>
                ) : (
                  <StatusPill ok={false}>{tr("idle")}</StatusPill>
                )}
              </div>

              {error ? (
                <pre tabIndex={0} className="max-h-56 overflow-auto whitespace-pre-wrap rounded-md border border-red-400/20 bg-red-950/20 p-3 font-mono text-xs leading-relaxed text-red-100">
                  {error}
                </pre>
              ) : (
                <div className="space-y-2 text-sm text-neutral-300">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-neutral-400">{tr("network")}</span>
                    <span className="font-mono text-orange-200">{tr(`networkNames.${network}`)}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-neutral-400">{tr("compiler")}</span>
                    <span className="text-right font-mono text-xs text-neutral-300">{result?.compiler ?? tr("readyAfterCompile")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-neutral-400">sigma-rust</span>
                    <span className={cn("text-right font-mono text-xs", hasCleanSigmaPass ? "text-emerald-300" : "text-amber-200")}>
                      {result?.sigmaError ? tr("wASMParseWarning") : result ? tr("wASMVerified") : tr("readyAfterCompile")}
                    </span>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-lg border border-white/10 bg-black/50">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 p-3">
                <div className="inline-grid grid-cols-3 rounded-md border border-white/10 bg-neutral-950 p-1">
                  {(["tree", "address", "sigma"] as const).map((tab) => (
                    <button
                      key={tr(`tabs.${tab}`)}
                      type="button"
                      onClick={() => setOutputTab(tab)}
                      className={cn(
                        "rounded px-3 py-1.5 text-xs font-medium uppercase tracking-[0.16em] transition",
                        outputTab === tab ? "bg-white text-black" : "text-neutral-400 hover:text-neutral-100",
                      )}
                    >
                      {tr(`tabs.${tab}`)}
                    </button>
                  ))}
                </div>
                {outputValue ? <CopyButton value={outputValue} label={tr("copyOutput")} /> : null}
              </div>

              <pre tabIndex={0} className="max-h-[330px] min-h-[210px] overflow-auto whitespace-pre-wrap break-all p-4 font-mono text-xs leading-relaxed text-neutral-200">
                {outputValue || tr("noOutput")}
              </pre>
            </div>

            <div className="min-h-[159px] rounded-lg border border-white/10 bg-black/50 px-4">
              {result ? (
                <>
                  <FieldRow label="P2S" value={result.address} />
                  <FieldRow label="ErgoTree" value={result.ergoTreeHex} />
                  <FieldRow label={tr("compiled")} value={result.compiledAt} mono={false} />
                </>
              ) : (
                <div className="grid min-h-[159px] content-center gap-2 py-3 text-sm text-neutral-400">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs uppercase tracking-[0.18em]">P2S</span>
                    <span className="font-mono text-xs">{tr("runCompile")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs uppercase tracking-[0.18em]">ErgoTree</span>
                    <span className="font-mono text-xs">{tr("runCompile")}</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs uppercase tracking-[0.18em]">{tr("compiled")}</span>
                    <span className="font-mono text-xs">{tr("runCompile")}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-lg border border-white/10 bg-black/50">
              <div className="flex h-11 items-center justify-between border-b border-white/10 px-4">
                <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-neutral-300">{tr("constants")}</h2>
                <Link href="/docs/developers/ergoscript-languages" className="text-xs text-orange-300 hover:text-orange-200">
                  {tr("docs")}
                </Link>
              </div>
              <textarea
                aria-label={tr("constantsInput")}
                value={constantsJson}
                disabled={!inputs}
                onChange={(event) => edit({ constantsJson: event.target.value })}
                spellCheck={false}
                suppressHydrationWarning
                className="h-32 w-full resize-none bg-transparent p-4 font-mono text-xs leading-relaxed text-neutral-200 outline-none placeholder:text-neutral-400"
                placeholder={`{\n  "deadline": "04d00f"\n}`}
              />
            </div>
          </div>
        </section>
      </div>
    </BackgroundWrapper>
  )
}
