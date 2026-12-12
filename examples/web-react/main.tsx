import { StrictMode, useState, type HTMLAttributes } from 'react'
import { createRoot } from 'react-dom/client'
import '../../registry/web/dialog.js'
import '../../registry/web/popover.js'
import '../../registry/web/dropdown-menu.js'
import '../../catalog/public/web/foundation.css'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'primer-dialog': HTMLAttributes<HTMLElement>
      'primer-popover': HTMLAttributes<HTMLElement>
      'primer-dropdown-menu': HTMLAttributes<HTMLElement>
    }
  }
}

function ViewToolbar() {
  const [name, setName] = useState('Project expenses')
  const [action, setAction] = useState('Active')
  return (
    <main className="primer-main primer-group">
      <h1>{name}</h1>
      <div className="primer-toolbar">
        <primer-dialog>
          <button type="button" className="primer-button primer-button-outline">Rename view</button>
          <dialog aria-labelledby="rename" aria-describedby="rename-hint" onClose={event => event.currentTarget.querySelector('form')?.reset()}>
            <h2 id="rename">Rename view</h2>
            <p id="rename-hint">Choose a name for the sidebar.</p>
            <form method="dialog" className="primer-group" onSubmit={event => {
              setName(String(new FormData(event.currentTarget).get('name')).trim())
            }}>
              <label className="primer-field">View name
                <input className="primer-input" name="name" required pattern=".*\S.*" defaultValue={name} />
              </label>
              <div className="primer-toolbar">
                <button className="primer-button">Save name</button>
                <button type="button" className="primer-button primer-button-ghost" data-primer-close="">Cancel</button>
              </div>
            </form>
          </dialog>
        </primer-dialog>
        <primer-popover>
          <button type="button" className="primer-button primer-button-outline">View details</button>
          <div popover="auto" aria-label="View details">
            <h2>{name}</h2>
            <p>12 records · Past month</p>
            <button type="button" className="primer-button primer-button-secondary" data-primer-close="">Done</button>
          </div>
        </primer-popover>
        <primer-dropdown-menu>
          <button type="button" className="primer-button primer-button-outline">Record actions</button>
          <div popover="auto" aria-label="Record actions">
            <button type="button" onClick={() => setAction('Pinned')}>Pin</button>
            <button type="button" disabled>Share</button>
            <button type="button" onClick={() => setAction('Duplicated')}>Duplicate</button>
            <button type="button" onClick={() => setAction('Archived')}>Archive</button>
          </div>
        </primer-dropdown-menu>
      </div>
      <output>{action}</output>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><ViewToolbar /></StrictMode>)
