{
  const root = document.querySelector('.primer-workspace');
  const toggle = document.querySelector('.primer-nav-toggle');
  const nav = document.querySelector('.primer-nav');
  const backdrop = document.querySelector('.primer-nav-backdrop');
  if (root && toggle && nav) {
    const setOpen = open => {
      root.classList.toggle('is-nav-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', () => {
      const open = !root.classList.contains('is-nav-open');
      setOpen(open);
      if (open) nav.querySelector('a')?.focus();
    });
    const closeToToggle = () => {
      if (!root.classList.contains('is-nav-open')) return;
      setOpen(false);
      toggle.focus();
    };
    backdrop?.addEventListener('click', closeToToggle);
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeToToggle();
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setOpen(false);
    });
  }
}
