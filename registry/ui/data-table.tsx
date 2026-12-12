"use client"

import { useState, type Key, type ReactNode } from "react"

export interface DataColumn<T> {
  id: string
  header: string
  cell: (row: T) => ReactNode
  /** Enable local sorting only when all matching rows are present. */
  compare?: (a: T, b: T) => number
  align?: "start" | "end"
}

type Sort = { id: string; direction: "ascending" | "descending" }

export interface DataTableProps<T> {
  caption: string
  columns: readonly DataColumn<T>[]
  rows: readonly T[]
  rowKey: (row: T) => Key
  defaultSort?: Sort
  empty?: ReactNode
}

export function DataTable<T>({
  caption, columns, rows, rowKey, defaultSort, empty = "No records",
}: DataTableProps<T>) {
  const [sort, setSort] = useState(defaultSort)
  const compare = columns.find(column => column.id === sort?.id)?.compare
  const ordered = compare
    ? [...rows].sort((a, b) => sort?.direction === "descending" ? compare(b, a) : compare(a, b))
    : rows

  // Narrow layouts reflow the same cells with CSS. Keep explicit table roles
  // for browsers that otherwise drop them when display changes.
  return (
    <div className="primer-table-frame">
      <table className="primer-data-table" aria-label={caption} role="table">
        <thead role="rowgroup">
          <tr role="row">
            {columns.map(column => {
              const direction = column.compare && sort?.id === column.id ? sort.direction : undefined
              return (
                <th key={column.id} scope="col" role="columnheader" data-align={column.align}
                  aria-sort={direction}>
                  {column.compare ? (
                    <button type="button" onClick={() => setSort({
                      id: column.id, direction: direction === "ascending" ? "descending" : "ascending",
                    })}>
                      {column.header}
                      <span aria-hidden="true">{direction === "ascending" ? "↑" : direction ? "↓" : "↕"}</span>
                    </button>
                  ) : column.header}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {ordered.map(row => (
            <tr key={rowKey(row)} role="row">
              {columns.map(column => (
                <td key={column.id} data-align={column.align} role="cell">
                  <span aria-hidden="true" className="primer-cell-label">{column.header}</span>
                  {column.cell(row)}
                </td>
              ))}
            </tr>
          ))}
          {!ordered.length && (
            <tr role="row">
              <td role="cell" className="primer-table-empty" colSpan={columns.length}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
