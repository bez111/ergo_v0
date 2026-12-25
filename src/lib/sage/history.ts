export interface ChatTurn {
  role: "user" | "assistant"
  content: string
}

export const MAX_QUESTION_CHARS = 4_000
/** Longer than the longest premium answer. */
const MAX_ANSWER_CHARS = 12_000
const MAX_TURNS = 12

/**
 * Turn the browser's transcript into a history that the model API accepts.
 *
 * The API rejects a conversation that starts with an assistant turn, which is
 * what a plain "last 12 turns" gives as soon as a chat grows past six questions.
 * Long turns are cut and not dropped, so a paid answer stays part of the thread.
 */
export function modelHistory(transcript: unknown): ChatTurn[] {
  if (!Array.isArray(transcript)) return []
  const turns = transcript.slice(-MAX_TURNS).flatMap((turn): ChatTurn[] => {
    const role = turn?.role
    const content = turn?.content
    if ((role !== "user" && role !== "assistant") || typeof content !== "string" || !content.trim()) return []
    return [{ role, content: content.slice(0, role === "user" ? MAX_QUESTION_CHARS : MAX_ANSWER_CHARS) }]
  })
  const firstQuestion = turns.findIndex((turn) => turn.role === "user")
  return firstQuestion === -1 ? [] : turns.slice(firstQuestion)
}
