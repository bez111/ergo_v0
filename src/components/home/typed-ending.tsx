"use client"

import { useEffect, useState } from "react"

const TYPE = 55
const ERASE = 28
const READ = 3600
const PAUSE = 350

/** The end of the headline. After a while it is erased and the next one is typed, like in a terminal. */
export function TypedEnding({ endings }: { endings: string[] }) {
  const [text, setText] = useState(endings[0])
  const key = endings.join("\n")

  useEffect(() => {
    const all = key.split("\n")
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    let timer: ReturnType<typeof setTimeout>

    function show(index: number, length: number, typing: boolean) {
      const ending = all[index]
      setText(ending.slice(0, length))
      if (typing && length < ending.length) timer = setTimeout(show, TYPE, index, length + 1, true)
      else if (typing) timer = setTimeout(show, READ, index, length, false)
      else if (length > 0) timer = setTimeout(show, ERASE, index, length - 1, false)
      else timer = setTimeout(show, PAUSE, (index + 1) % all.length, 0, true)
    }
    function restart() {
      clearTimeout(timer)
      if (motion.matches) setText(all[0])
      else show(0, all[0].length, true)
    }
    restart()
    motion.addEventListener("change", restart)
    return () => {
      clearTimeout(timer)
      motion.removeEventListener("change", restart)
    }
  }, [key])

  // All endings lie on top of each other, so the longest one keeps its place and nothing on the page jumps.
  return (
    <span aria-hidden="true" className="grid text-orange-400">
      {endings.map((ending) => (
        <span key={ending} data-ending={ending} className="invisible col-start-1 row-start-1 before:content-[attr(data-ending)_'\_']" />
      ))}
      <span className="col-start-1 row-start-1">
        {text}<span className="text-orange-500 before:content-['\_'] motion-safe:animate-pulse" />
      </span>
    </span>
  )
}
