"use client"

import type { ComponentProps } from "react"
import * as Primitive from "@radix-ui/react-dropdown-menu"

export const DropdownMenu = Primitive.Root
export const DropdownMenuTrigger = Primitive.Trigger

export type DropdownMenuContentProps = ComponentProps<typeof Primitive.Content> & {
  container?: ComponentProps<typeof Primitive.Portal>["container"]
}

export function DropdownMenuContent({ container, className = "", ...props }: DropdownMenuContentProps) {
  return (
    <Primitive.Portal container={container}>
      <Primitive.Content align="end" {...props} className={`primer-menu ${className}`.trim()} />
    </Primitive.Portal>
  )
}

export function DropdownMenuItem({ className = "", ...props }: ComponentProps<typeof Primitive.Item>) {
  return <Primitive.Item {...props} className={`primer-menu-item ${className}`.trim()} />
}
