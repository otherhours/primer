"use client"

import type { ComponentProps } from "react"
import * as Primitive from "@radix-ui/react-popover"

export const Popover = Primitive.Root
export const PopoverTrigger = Primitive.Trigger
export const PopoverClose = Primitive.Close

export function PopoverContent({ className = "", ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Content align="start" {...props} className={`primer-popover ${className}`.trim()} />
    </Primitive.Portal>
  )
}
