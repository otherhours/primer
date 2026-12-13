"use client"

import { useEffect, useId, useRef, useState, type FormEvent } from "react"
import { Button } from "./button"
import { Input } from "./input"
import { Select } from "./select"
import { DataTable } from "./data-table"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./dropdown-menu"
import { Popover, PopoverContent, PopoverTrigger } from "./popover"
import { CommandPalette } from "./command-palette"

const views = ["All records", "Starred", "Archived"] as const
type View = typeof views[number]
const categories = ["Income", "Equipment", "Services", "Travel", "Supplies"] as const
type Entry = {
  id: string
  name: string
  date: string
  category: typeof categories[number]
  cents: number
  starred?: boolean
  archived?: boolean
}

// Fixed, fictional records. Amounts are integer cents, dates are local calendar days.
const sample: Entry[] = [
  { id: "1", name: "Northline Studio", date: "2026-11-26", category: "Income", cents: 285000, starred: true },
  { id: "2", name: "Lantern Hosting", date: "2026-11-25", category: "Services", cents: -2400 },
  { id: "3", name: "Central Station", date: "2026-11-24", category: "Travel", cents: -6750 },
  { id: "4", name: "Oak Street Print Shop", date: "2026-11-23", category: "Supplies", cents: -18600 },
  { id: "5", name: "Harbor Audio", date: "2026-11-22", category: "Equipment", cents: -32999, starred: true },
  { id: "6", name: "June & Finch", date: "2026-11-21", category: "Income", cents: 95000 },
  { id: "7", name: "Field Notes Press", date: "2026-11-20", category: "Supplies", cents: -3150 },
  { id: "8", name: "Parcel Post", date: "2026-11-18", category: "Services", cents: -1220, archived: true },
]
const amount = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", signDisplay: "exceptZero" })
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" })

const icons = {
  "All records": "M4 4h16v16H4z M4 9h16 M4 14h16 M10 9v11",
  Starred: "M12 3l3 6 6 .9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.9 9 9z",
  Archived: "M3 4h18v4H3z M5 8v12h14V8 M10 12h4",
  Menu: "M3 6h18 M3 12h18 M3 18h18",
  Add: "M12 4v16 M4 12h16",
  Commands: "M9 9h6v6H9z M9 9H6a3 3 0 1 1 3-3z M15 9V6a3 3 0 1 1 3 3z M9 15v3a3 3 0 1 1-3-3z M15 15h3a3 3 0 1 1-3 3z",
  More: "M5 12h.5 M12 12h.5 M19 12h.5",
}

function Icon({ name }: { name: keyof typeof icons }) {
  return (
    <svg className="primer-ledger-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none"
      stroke="currentColor" strokeWidth={name === "More" ? 3 : 1.6} strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name]} />
    </svg>
  )
}

function inView(row: Entry, view: View) {
  return view === "Archived" ? row.archived : !row.archived && (view === "All records" || row.starred)
}

/** Copy this block into an app and replace its in-memory collection with the app's store. */
export function Workspace() {
  const [rows, setRows] = useState(sample)
  const [view, setView] = useState<View>("All records")
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("")
  const [editor, setEditor] = useState<Entry | null>(null)
  const [drawer, setDrawer] = useState(false)
  const [commands, setCommands] = useState(false)
  const [notice, setNotice] = useState("")
  const search = useRef<HTMLInputElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const id = useId()

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" ||
          event.repeat || event.isComposing || event.defaultPrevented || event.shiftKey || event.altKey) return
      if (event.target instanceof Element) {
        if (event.target.closest("input, textarea, select, [contenteditable]")) return
        const owner = event.target.closest(".primer-ledger")
        if (owner && !owner.contains(search.current)) return
      }
      // Web menus and popovers keep their roles when closed. Only a displayed layer owns focus.
      const layers = document.querySelectorAll('[role="dialog"], [role="menu"], dialog[open]')
      for (const layer of layers) {
        if (layer.getClientRects().length && getComputedStyle(layer).visibility === "visible") return
      }
      event.preventDefault()
      setCommands(true)
    }
    document.addEventListener("keydown", shortcut)
    return () => document.removeEventListener("keydown", shortcut)
  }, [])

  const term = query.trim().toLowerCase()
  const visible = rows.filter(row => inView(row, view) && (!category || row.category === category)
    && row.name.toLowerCase().includes(term))
  const total = visible.reduce((sum, row) => sum + row.cents, 0)

  function navigate(next: View) {
    setView(next)
    setQuery("")
    setCategory("")
    setNotice("")
    setDrawer(false)
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editor) return
    const data = new FormData(event.currentTarget)
    const entry: Entry = {
      ...editor,
      id: editor.id || crypto.randomUUID(),
      name: String(data.get("name")).trim(),
      cents: Math.round(Number(data.get("amount")) * 100),
      date: String(data.get("date")),
      category: data.get("category") as Entry["category"],
    }
    setRows(current => editor.id ? current.map(row => row.id === editor.id ? entry : row) : [entry, ...current])
    if (!editor.id) navigate("All records")
    setNotice(`Saved ${entry.name}.`)
    setEditor(null)
  }

  function update(entry: Entry, message: string) {
    setRows(current => current.map(row => row.id === entry.id ? entry : row))
    setNotice(`${entry.name} ${message}.`)
    // The menu trigger disappears when its row no longer belongs to this view.
    if (!inView(entry, view)) requestAnimationFrame(() => search.current?.focus())
  }

  const destinations = (
    <nav className="primer-group" aria-label="Record views">
      {views.map(name => (
        <Button key={name} variant="ghost" aria-current={view === name ? "page" : undefined}
          onClick={() => navigate(name)}>
          <Icon name={name} />{name}
          <span className="primer-row-meta" aria-hidden="true">{rows.filter(row => inView(row, name)).length}</span>
        </Button>
      ))}
    </nav>
  )
  const filtered = !!(term || category)
  const clear = () => {
    navigate(filtered ? view : "All records")
    search.current?.focus()
  }

  return (
    <div className="primer-workspace primer-ledger">
      <aside className="primer-nav">
        <div className="primer-toolbar primer-heading">
          <svg className="primer-ledger-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="var(--primer-color-accent-vivid)" d="M1 21 11 2h4L5 21Z M9 21l7-13 7 13Z" />
          </svg>
          Atlas
        </div>
        {destinations}
        <small className="primer-subdued">Sample ledger · Changes reset on reload</small>
      </aside>
      <main className="primer-main">
        <div className="primer-ledger-page">
          <header className="primer-toolbar">
            <Dialog open={drawer} onOpenChange={setDrawer}>
              <DialogTrigger asChild>
                <Button className="primer-nav-toggle" variant="ghost" aria-label="Menu"><Icon name="Menu" /></Button>
              </DialogTrigger>
              <DialogContent className="primer-ledger-drawer">
                <DialogTitle>Atlas</DialogTitle>
                <DialogDescription>Choose a record view</DialogDescription>
                {destinations}
                <DialogClose asChild><Button variant="outline">Close</Button></DialogClose>
              </DialogContent>
            </Dialog>
            <h1 className="primer-folio-title">{view}</h1>
            <CommandPalette open={commands} onOpenChange={setCommands}
              commands={views.map(name => ({ id: name, label: `Show ${name.toLowerCase()}`, onSelect: () => navigate(name) }))}
              trigger={<Button variant="ghost" aria-keyshortcuts="Control+K Meta+K" title="Commands (Ctrl or ⌘ + K)">
                <Icon name="Commands" />Commands
              </Button>} />
            <Button onClick={event => {
              opener.current = event.currentTarget
              const now = new Date()
              const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
              setEditor({ id: "", name: "", category: "Services", cents: 0, date: today })
            }}><Icon name="Add" />New record</Button>
          </header>

          <div className="primer-toolbar primer-ledger-filters">
            <div className="primer-field">
              <label htmlFor={id + "-search"}>Search records</label>
              <Input type="search" id={id + "-search"} ref={search} placeholder="Find by name"
                value={query} onChange={event => { setQuery(event.target.value); setNotice("") }} />
            </div>
            <div className="primer-field">
              <label htmlFor={id + "-filter"}>Category</label>
              <Select id={id + "-filter"} value={category}
                onChange={event => { setCategory(event.target.value); setNotice("") }}>
                <option value="">All categories</option>
                {categories.map(name => <option key={name}>{name}</option>)}
              </Select>
            </div>
            <Popover>
              <PopoverTrigger asChild><Button variant="secondary">Totals</Button></PopoverTrigger>
              <PopoverContent aria-label="Totals">
                <strong>Net amount</strong>
                <p>{amount.format(total / 100)} across {visible.length} {visible.length === 1 ? "record" : "records"}</p>
              </PopoverContent>
            </Popover>
          </div>
          <div className="primer-subdued" role="status">
            {notice} {visible.length} {visible.length === 1 ? "record" : "records"}
          </div>
          <DataTable caption={view} rows={visible} rowKey={row => row.id}
            defaultSort={{ id: "date", direction: "descending" }}
            empty={!filtered && view === "All records"
              ? "No active records. Add a record or restore one from Archived."
              : <>
                  <p>{filtered ? "No matching records" : `No ${view.toLowerCase()} records`}</p>
                  <Button variant="link" onClick={clear}>{filtered ? "Clear filters" : "Show all records"}</Button>
                </>}
            columns={[
              { id: "name", header: "Name", compare: (a, b) => a.name.localeCompare(b.name),
                cell: row => (
                  <Button variant="ghost" className="primer-ledger-name" title={`Edit ${row.name}`} onClick={event => {
                    opener.current = event.currentTarget
                    setEditor(row)
                  }}>
                    {row.starred && <span role="img" aria-label="Starred"><Icon name="Starred" /></span>}
                    {row.name}
                  </Button>
                ) },
              { id: "category", header: "Category", compare: (a, b) => a.category.localeCompare(b.category),
                cell: row => <span className="primer-subdued">{row.category}</span> },
              { id: "date", header: "Date", compare: (a, b) => a.date.localeCompare(b.date),
                cell: row => <time dateTime={row.date}>{date.format(new Date(row.date))}</time> },
              { id: "amount", header: "Amount", align: "end", compare: (a, b) => a.cents - b.cents,
                cell: row => <span className={row.cents > 0 ? "primer-success" : undefined}>{amount.format(row.cents / 100)}</span> },
              { id: "actions", header: "Actions", align: "end", cell: row => (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" aria-label={`Actions for ${row.name}`}><Icon name="More" /></Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => update({ ...row, starred: !row.starred }, row.starred ? "unstarred" : "starred")}>
                      {row.starred ? "Unstar" : "Star"}
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => update({ ...row, archived: !row.archived }, row.archived ? "restored" : "archived")}>
                      {row.archived ? "Restore" : "Archive"}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) },
            ]}
          />
        </div>
      </main>
      <Dialog open={!!editor} onOpenChange={open => { if (!open) setEditor(null) }}>
        <DialogContent onCloseAutoFocus={event => {
          event.preventDefault()
          const target = opener.current?.isConnected ? opener.current : search.current
          target?.focus()
        }}>
          {editor && <>
            <DialogTitle>{editor.id ? "Edit record" : "New record"}</DialogTitle>
            <DialogDescription>All fields are required. Use a negative amount for an expense. Changes reset on reload.</DialogDescription>
            <form className="primer-group primer-ledger-form" onSubmit={save}>
              <label className="primer-field">Name
                <Input name="name" required pattern={".*\\S.*"} title="Enter a name with at least one non-space character."
                  defaultValue={editor.name} />
              </label>
              <label className="primer-field">Amount (USD)
                <Input name="amount" type="number" required step="0.01" min="-999999999" max="999999999"
                  defaultValue={editor.id ? editor.cents / 100 : ""} />
              </label>
              <label className="primer-field">Date
                <Input name="date" type="date" required max="9999-12-31" defaultValue={editor.date} />
              </label>
              <label className="primer-field">Category
                <Select name="category" defaultValue={editor.category}>
                  {categories.map(name => <option key={name}>{name}</option>)}
                </Select>
              </label>
              <div className="primer-toolbar">
                <Button type="submit">Save record</Button>
                <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
              </div>
            </form>
          </>}
        </DialogContent>
      </Dialog>
    </div>
  )
}
