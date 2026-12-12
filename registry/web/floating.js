let sequence = 0

/** @param {HTMLButtonElement} trigger @param {HTMLElement} panel */
function position(trigger, panel) {
  const anchor = trigger.getBoundingClientRect()
  const { clientWidth, clientHeight } = panel.ownerDocument.documentElement
  const style = getComputedStyle(panel)
  const gap = parseFloat(style.getPropertyValue('--primer-space-small-300')) || 0
  const above = anchor.top - 2 * gap
  const below = clientHeight - anchor.bottom - 2 * gap
  const needed = panel.scrollHeight + panel.offsetHeight - panel.clientHeight
  const flip = needed > below && above > below
  panel.style.maxHeight = Math.max(0, flip ? above : below) + 'px'

  // Align a details panel to the start of its trigger and an action menu to the end.
  const { width, height } = panel.getBoundingClientRect()
  const right = (panel.role === 'menu') !== (style.direction === 'rtl')
  const x = right ? anchor.right - width : anchor.left
  const y = flip ? anchor.top - height - gap : anchor.bottom + gap
  panel.style.left = Math.max(gap, Math.min(x, clientWidth - width - gap)) + 'px'
  panel.style.top = Math.max(gap, Math.min(y, clientHeight - height - gap)) + 'px'
}

/**
 * Register a light-DOM wrapper. Native auto popovers own top-layer stacking,
 * outside dismissal and the relationship between the opener and the panel.
 * @param {string} name
 * @param {'dialog' | 'menu'} role
 * @param {(trigger: HTMLButtonElement, panel: HTMLElement, signal: AbortSignal, close: () => void) => () => void} configure
 */
export function defineFloating(name, role, configure) {
  if (customElements.get(name) || !('showPopover' in HTMLElement.prototype)) return
  customElements.define(name, class extends HTMLElement {
    #children = new MutationObserver(() => this.#bind())
    #events = new AbortController()

    connectedCallback() {
      this.#children.observe(this, { childList: true })
      this.#bind()
    }

    disconnectedCallback() {
      this.#children.disconnect()
      this.#events.abort()
    }

    #bind() {
      this.#events.abort()
      const trigger = this.querySelector(':scope > button')
      const panel = this.querySelector(':scope > [popover]')
      if (!(trigger instanceof HTMLButtonElement && panel instanceof HTMLElement)) return
      this.#events = new AbortController()
      const { signal } = this.#events
      const doc = this.ownerDocument
      if (!panel.id || doc.getElementById(panel.id) !== panel) {
        while (doc.getElementById(name + '-' + sequence)) sequence++
        panel.id = name + '-' + sequence++
      }
      panel.popover = 'auto'
      panel.classList.add(role === 'menu' ? 'primer-menu' : 'primer-popover')
      panel.role = role
      panel.tabIndex = -1
      if (!trigger.hasAttribute('type')) trigger.type = 'button'
      trigger.popoverTargetElement = panel
      trigger.setAttribute('aria-controls', panel.id)
      trigger.setAttribute('aria-haspopup', role)
      trigger.addEventListener('click', event => {
        if (trigger.ariaDisabled === 'true') event.preventDefault()
      }, { signal })
      const open = () => panel.matches(':popover-open')
      const close = () => {
        if (!open()) return
        panel.hidePopover()
        trigger.focus({ preventScroll: true })
      }
      const focus = configure(trigger, panel, signal, close)
      let stop = () => {}
      const sync = () => {
        stop()
        trigger.setAttribute('aria-expanded', String(open()))
        if (!open()) return
        const active = new AbortController()
        const update = () => position(trigger, panel)
        const size = new ResizeObserver(update)
        size.observe(trigger)
        size.observe(panel)
        window.addEventListener('resize', update, { signal: active.signal })
        doc.addEventListener('scroll', update, { capture: true, signal: active.signal })
        doc.addEventListener('focusin', event => {
          if (!event.composedPath().includes(this) && open()) panel.hidePopover()
        }, { signal: active.signal })
        stop = () => {
          active.abort()
          size.disconnect()
        }
        update()
        focus()
      }
      signal.addEventListener('abort', () => {
        stop()
        if (open()) panel.hidePopover()
        trigger.popoverTargetElement = null
        trigger.removeAttribute('aria-expanded')
        trigger.removeAttribute('aria-haspopup')
        trigger.removeAttribute('aria-controls')
      })
      // The native toggle task can arrive after the browser's first paint.
      panel.addEventListener('beforetoggle', event => {
        if (event.newState === 'open') requestAnimationFrame(() => {
          if (!signal.aborted && open()) position(trigger, panel)
        })
      }, { signal })
      panel.addEventListener('toggle', sync, { signal })
      panel.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || event.defaultPrevented || panel.querySelector(':popover-open')) return
        event.preventDefault()
        event.stopPropagation()
        close()
      }, { signal })
      sync()
    }
  })
}
