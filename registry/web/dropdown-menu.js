import { defineFloating } from './floating.js'

defineFloating('primer-dropdown-menu', 'menu', (trigger, panel, signal, close) => {
  const buttons = () => Array.from(panel.querySelectorAll(':scope > button'))
    .filter(item => item instanceof HTMLButtonElement)
  const enabled = () => buttons().filter(item =>
    !item.matches(':disabled, [hidden], [inert]') && item.getClientRects().length &&
    getComputedStyle(item).visibility === 'visible')
  const prepare = () => {
    for (const item of buttons()) {
      if (!item.hasAttribute('type')) item.type = 'button'
      item.role = 'menuitem'
      item.tabIndex = -1
      item.classList.add('primer-menu-item')
      item.toggleAttribute('data-disabled', item.matches(':disabled'))
    }
    // A host update can remove the focused action without moving focus
    // anywhere useful. Keep Escape and arrow navigation on the open menu.
    if (!panel.matches(':popover-open')) return
    const active = panel.ownerDocument.activeElement
    const available = enabled()
    if (active === panel.ownerDocument.body || active === panel ||
        (active instanceof HTMLButtonElement && panel.contains(active) && !available.includes(active))) {
      const target = available[0] ?? panel
      target.focus()
    }
  }
  const observer = new MutationObserver(prepare)
  observer.observe(panel, { childList: true, subtree: true, attributeFilter: ['disabled', 'hidden', 'inert'] })
  signal.addEventListener('abort', () => observer.disconnect())
  prepare()

  let last = false
  let prefix = ''
  let typed = 0
  trigger.addEventListener('keydown', event => {
    if (event.defaultPrevented || trigger.ariaDisabled === 'true') return
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
    event.preventDefault()
    last = event.key === 'ArrowUp'
    if (panel.matches(':popover-open')) focusItem()
    else trigger.click()
  }, { signal })

  panel.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return
    if (event.key === 'Tab') return close()
    const items = enabled()
    if (!items.length) return
    const current = items.findIndex(item => item.matches(':focus'))
    let next
    switch (event.key) {
      case 'Home': next = items[0]; break
      case 'End': next = items.at(-1); break
      case 'ArrowUp': next = items.at(current > 0 ? current - 1 : -1); break
      case 'ArrowDown': next = items[(current + 1) % items.length]; break
      default: {
        if (event.key.length !== 1 || event.key === ' ') return
        const key = event.key.toLowerCase()
        prefix = event.timeStamp - typed > 500 || prefix === key ? key : prefix + key
        typed = event.timeStamp
        const ordered = [...items.slice(current + 1), ...items.slice(0, current + 1)]
        next = ordered.find(item => (item.ariaLabel || item.textContent).trim().toLowerCase().startsWith(prefix))
      }
    }
    event.preventDefault()
    next?.focus()
  }, { signal })

  for (const type of ['focusin', 'focusout']) {
    panel.addEventListener(type, event => {
      if (event.target instanceof HTMLButtonElement) event.target.toggleAttribute('data-highlighted', type === 'focusin')
    }, { signal })
  }
  panel.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch' || !(event.target instanceof Element)) return
    const item = event.target.closest('button')
    if (item?.parentElement === panel) item.focus({ preventScroll: true })
  }, { signal })
  // Close before the application's click handler can open another layer.
  panel.addEventListener('click', event => {
    if (!(event.target instanceof Element)) return
    const item = event.target.closest('button')
    if (item?.parentElement === panel && !item.disabled) close()
  }, { signal, capture: true })

  function focusItem() {
    prefix = ''
    const item = enabled().at(last ? -1 : 0) ?? panel
    last = false
    item.focus()
  }
  return focusItem
})
