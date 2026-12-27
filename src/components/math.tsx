import katex from "katex"

type MathProps = { math: string; children?: never } | { math?: never; children: string }

function render({ math, children }: MathProps, displayMode: boolean) {
  return { __html: katex.renderToString(math ?? children ?? "", { displayMode, throwOnError: false }) }
}

/** Formulas are turned into HTML on the server. The page must import "katex/dist/katex.min.css". */
export function InlineMath(props: MathProps) {
  return <span dangerouslySetInnerHTML={render(props, false)} />
}

export function BlockMath(props: MathProps) {
  return <div className="overflow-x-auto" dangerouslySetInnerHTML={render(props, true)} />
}
