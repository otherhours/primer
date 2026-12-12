"use client"

import { useEffect, useId, useRef, useState, type ReactElement } from "react"
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger, type DialogContentProps } from "./dialog"
import { Input } from "./input"

export type Command = {
  id: string
  label: string
  keywords?: string
  disabled?: boolean
  onSelect: () => void
}

export type CommandPaletteProps = {
  commands: readonly Command[]
  container?: DialogContentProps["container"]
  trigger: ReactElement
  title?: string
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

export function CommandPalette({ commands, trigger, container, title = "Commands", open, onOpenChange }: CommandPaletteProps) {
  const [localOpen, setLocalOpen] = useState(false)

  function changeOpen(next: boolean) {
    if (open === undefined) setLocalOpen(next)
    onOpenChange?.(next)
  }

  return (
    <Dialog open={open ?? localOpen} onOpenChange={changeOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent container={container} aria-describedby={undefined} onCloseAutoFocus={event => {
        // A command may already have moved focus into another dialog or page.
        if (document.activeElement !== document.body) event.preventDefault()
      }}>
        <DialogTitle>{title}</DialogTitle>
        <CommandSearch commands={commands} close={() => changeOpen(false)} />
        <DialogClose className="primer-button primer-button-ghost">Close</DialogClose>
      </DialogContent>
    </Dialog>
  )
}

// Mount the search with the dialog so closing discards the query and selection.
function CommandSearch({ commands, close }: { commands: readonly Command[], close: () => void }) {
  const id = useId()
  const selection = useRef<HTMLLIElement>(null)
  const [query, setQuery] = useState("")
  const [selectedId, setSelectedId] = useState<string>()
  const term = query.trim().toLowerCase()
  const matches = commands.filter(command =>
    `${command.label} ${command.keywords ?? ""}`.toLowerCase().includes(term)
  )
  const enabled = matches.filter(command => !command.disabled)
  const active = enabled.find(command => command.id === selectedId) ?? enabled[0]

  useEffect(() => {
    selection.current?.scrollIntoView({ block: "nearest" })
  }, [active?.id, query])

  function run(command: Command) {
    if (command.disabled) return
    close()
    command.onSelect()
  }

  return (
    <div className="primer-command-search">
      <div className="primer-field">
        <label htmlFor={id}>Find a command</label>
        <Input
          id={id}
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={matches.length > 0}
          aria-controls={`${id}-list`}
          aria-activedescendant={active && `${id}-option-${matches.indexOf(active)}`}
          value={query}
          onChange={event => {
            setQuery(event.target.value)
            setSelectedId(undefined)
          }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing || !active) return
            if (event.key === "Enter") {
              event.preventDefault()
              run(active)
            } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault()
              const delta = event.key === "ArrowDown" ? 1 : -1
              const next = (enabled.indexOf(active) + delta + enabled.length) % enabled.length
              setSelectedId(enabled[next]!.id)
            }
          }}
        />
      </div>
      <ul id={`${id}-list`} role="listbox" aria-label="Commands" hidden={!matches.length}>
        {matches.map((command, index) => (
          <li
            key={command.id}
            id={`${id}-option-${index}`}
            ref={command === active ? selection : null}
            role="option"
            aria-selected={command === active}
            aria-disabled={command.disabled}
            onMouseDown={event => event.preventDefault()}
            onClick={() => run(command)}
          >
            {command.label}
          </li>
        ))}
      </ul>
      <span role="status" className="primer-subdued">
        {!matches.length ? "No matching commands" : !active ? "No available commands" : null}
      </span>
    </div>
  )
}
