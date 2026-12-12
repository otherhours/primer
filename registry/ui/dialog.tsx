"use client"

import type { ComponentProps } from "react"
import * as Primitive from "@radix-ui/react-dialog"

export const Dialog = Primitive.Root
export const DialogTrigger = Primitive.Trigger
export const DialogTitle = Primitive.Title
export const DialogDescription = Primitive.Description
export const DialogClose = Primitive.Close

export type DialogContentProps = ComponentProps<typeof Primitive.Content> & {
  container?: ComponentProps<typeof Primitive.Portal>["container"]
}

export function DialogContent({ container, className = "", ...props }: DialogContentProps) {
  return (
    <Primitive.Portal container={container}>
      <Primitive.Overlay className="primer-scrim" />
      <Primitive.Content {...props} className={`primer-dialog ${className}`.trim()} />
    </Primitive.Portal>
  )
}
