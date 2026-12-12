import { defineFloating } from './floating.js'

defineFloating('primer-popover', 'dialog', (_, panel, signal, close) => {
  panel.addEventListener('click', event => {
    if (event.defaultPrevented || !(event.target instanceof Element)) return
    const button = event.target.closest('button[data-primer-close]')
    if (button?.closest('[popover],dialog') === panel) close()
  }, { signal })

  return () => {
    if (panel.querySelector(':focus')) return
    const controls = panel.querySelectorAll('a[href], button, input, select, textarea, [tabindex], [contenteditable]')
    for (const control of controls) {
      if (!(control instanceof HTMLElement) || control.tabIndex < 0) continue
      control.focus()
      if (control.matches(':focus')) return
    }
    panel.focus()
  }
})
