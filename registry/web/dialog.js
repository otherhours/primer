// Keep the application's form, labels, and submit/cancel events in the light DOM.
class PrimerDialog extends HTMLElement {
  #children = new MutationObserver(() => this.#connect())
  #listeners = new AbortController()

  connectedCallback() {
    this.#children.observe(this, { childList: true })
    this.#connect()
  }

  disconnectedCallback() {
    this.#children.disconnect()
    this.#listeners.abort()
    const dialog = this.querySelector(':scope > dialog[open]')
    if (dialog instanceof HTMLDialogElement) dialog.close()
  }

  #connect() {
    this.#listeners.abort()
    const trigger = this.querySelector(':scope > button')
    const dialog = this.querySelector(':scope > dialog')
    if (!(trigger instanceof HTMLButtonElement && dialog instanceof HTMLDialogElement)) return

    this.#listeners = new AbortController()
    const { signal } = this.#listeners
    dialog.classList.add('primer-dialog')
    if (!dialog.hasAttribute('closedby')) dialog.setAttribute('closedby', 'any')
    if (!trigger.hasAttribute('type')) trigger.type = 'button'
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.addEventListener('click', event => {
      if (event.defaultPrevented || dialog.open || trigger.getAttribute('aria-disabled') === 'true') return
      // Pointer activation does not focus a button on every platform. The browser
      // restores this focus on close without stealing it from a subsequent layer.
      trigger.focus({ preventScroll: true })
      dialog.returnValue = ''
      dialog.showModal()
    }, { signal })

    const cancel = () => {
      if (typeof dialog.requestClose === 'function') dialog.requestClose()
      else if (dialog.dispatchEvent(new Event('cancel', { cancelable: true }))) dialog.close()
    }
    dialog.addEventListener('click', event => {
      if (event.defaultPrevented || !(event.target instanceof Element)) return
      const close = event.target.closest('button[data-primer-close]')
      if (close?.closest('dialog, [popover]') === dialog) cancel()
    }, { signal })

    // Older WebViews lack closedby. Require both ends of a tap on the scrim.
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      /** @param {PointerEvent} event */
      const outside = event => {
        const rect = dialog.getBoundingClientRect()
        return event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right ||
          event.clientY < rect.top || event.clientY > rect.bottom)
      }
      let startedOutside = false
      dialog.addEventListener('pointerdown', event => { startedOutside = outside(event) }, { signal })
      dialog.addEventListener('pointerup', event => {
        if (startedOutside && outside(event) && dialog.getAttribute('closedby') === 'any') cancel()
        startedOutside = false
      }, { signal })
    }

    // showModal() makes the rest of the page inert. Also wrap at each end
    // instead of tabbing into the browser chrome.
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab' || event.defaultPrevented || !(event.target instanceof Element) ||
          event.target.closest('dialog, [popover]') !== dialog) return
      const stops = [...dialog.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex],[contenteditable]')]
        .filter(node => node instanceof HTMLElement && node.tabIndex >= 0 && !node.matches(':disabled') &&
          !node.closest('[inert]') && node.getClientRects().length && getComputedStyle(node).visibility === 'visible')
      const first = stops[0]
      const last = stops.at(-1)
      const wrap = event.shiftKey ? event.target === first : event.target === last
      if (wrap || !stops.length) {
        event.preventDefault()
        const next = event.shiftKey ? last : first
        if (next instanceof HTMLElement) next.focus()
      }
    }, { signal })
  }
}

if (!customElements.get('primer-dialog')) customElements.define('primer-dialog', PrimerDialog)
