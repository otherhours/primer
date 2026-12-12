"use client"

import type { ComponentProps } from "react"
import * as Primitive from "@radix-ui/react-popover"

export const Popover = Primitive.Root
export const PopoverTrigger = Primitive.Trigger
export const PopoverClose = Primitive.Close

export type PopoverContentProps = ComponentProps<typeof Primitive.Content> & {
  container?: ComponentProps<typeof Primitive.Portal>["container"]
}

export function PopoverContent({ container, className = "", ...props }: PopoverContentProps) {
  return (
    <Primitive.Portal container={container}>
      <Primitive.Content align="start" {...props} className={`primer-popover ${className}`.trim()} />
    </Primitive.Portal>
  )
}
