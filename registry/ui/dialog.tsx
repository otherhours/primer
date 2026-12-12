"use client"

import type { ComponentProps } from "react"
import * as Primitive from "@radix-ui/react-dialog"

export const Dialog = Primitive.Root
export const DialogTrigger = Primitive.Trigger
export const DialogTitle = Primitive.Title
export const DialogDescription = Primitive.Description
export const DialogClose = Primitive.Close

export function DialogContent({ className = "", ...props }: ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="primer-scrim" />
      <Primitive.Content {...props} className={`primer-dialog ${className}`.trim()} />
    </Primitive.Portal>
  )
}
