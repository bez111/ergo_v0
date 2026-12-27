"use client"

import type { ComponentProps } from "react"
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible"
import { cn } from "@/lib/utils"

const Collapsible = CollapsiblePrimitive.Root

const CollapsibleTrigger = CollapsiblePrimitive.CollapsibleTrigger

/** Closed content stays in the HTML, so search engines see it. */
function CollapsibleContent({ className, ...props }: ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return <CollapsiblePrimitive.CollapsibleContent forceMount className={cn("data-[state=closed]:hidden", className)} {...props} />
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
