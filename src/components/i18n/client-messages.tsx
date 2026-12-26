import { getMessages } from "next-intl/server"
import { pickMessages } from "@/i18n/pick-messages"
import { AddMessages } from "./add-messages"

/** Makes page texts available to client components, on top of the ones that every page has. */
export async function ClientMessages({ locale, pick, children }: {
  locale: string
  /** Branches of the message files, such as "technology.nipopows". */
  pick: readonly string[]
  children: React.ReactNode
}) {
  return <AddMessages messages={pickMessages(await getMessages({ locale }), pick)}>{children}</AddMessages>
}
