/** Text with a short colour glitch every few seconds. The styles are in globals.css, there is no script. */
export function GlitchText({ text, className = "" }: { text: string; className?: string }) {
  return <span className={`glitch-text ${className}`} data-text={text}>{text}</span>
}
