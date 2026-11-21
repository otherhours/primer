// Private catalog recipe. Applications adapt this behavior; it is not a runtime API.
export function normalizeAnimation(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) { value.forEach(normalizeAnimation); return value; }
  if (Array.isArray(value.masksProperties)) for (const mask of value.masksProperties) mask.x ??= {a: 0, k: 0};
  if (value.a === 1 && Array.isArray(value.k) && value.k.length === 1 && value.k[0]?.s !== undefined) {
    const start = value.k[0].s;
    value.a = 0;
    value.k = Array.isArray(start) && start.length === 1 ? start[0] : start;
  }
  Object.values(value).forEach(normalizeAnimation);
  return value;
}
export function mountMotion(button, options = {}) {
  const fallback = button.querySelector('.motion-fallback');
  const container = button.querySelector('.motion-player');
  const status = button.querySelector('.motion-state');
  const reduced = options.media ?? matchMedia('(prefers-reduced-motion: reduce)');
  const scheduleFrame = options.scheduleFrame ?? requestAnimationFrame;
  const loadRuntime = options.loadRuntime ?? (() => import('lottie-web/build/player/lottie_light'));
  const loadData = options.loadData ?? (async url => {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Animation unavailable');
    return response.json();
  });
  const rest = Number(button.dataset.rest);
  const end = Number(button.dataset.end ?? rest);
  const name = button.dataset.motion;
  let player, pending = false, ready = false, failed = false, alive = true, generation = 0;
  const stateLabels = {loading: 'Loading', resting: 'Resting', playing: 'Playing', failed: 'Static fallback'};
  const setState = value => {
    button.dataset.motionState = value;
    if (status) status.textContent = stateLabels[value];
  };
  setState('loading');
  button.dataset.motionRuns = '0';
  container.hidden = true;
  const active = () => alive && button.isConnected && button.dataset.motion === name;
  const healthy = instance => active() && !failed && instance === player;
  const blocked = () => button.matches(':disabled') || button.getAttribute('aria-disabled') === 'true' || button.getAttribute('aria-busy') === 'true' || button.dataset.loading === 'true';
  function fail(instance = player) {
    if (!active() || instance !== player) return;
    failed = true; pending = false; ready = false;
    button.dataset.motionError = 'true';
    button.dataset.motionReady = 'false';
    setState('failed');
    fallback.hidden = false; container.hidden = true;
    const previous = player; player = undefined;
    previous?.destroy();
  }
  function renderRest(instance = player) {
    if (!instance || !healthy(instance)) return false;
    try { instance.goToAndStop(rest, true); }
    catch { fail(instance); }
    // Some renderer errors are emitted as events instead of thrown exceptions.
    if (!healthy(instance)) return false;
    setState('resting');
    return true;
  }
  function replay() {
    if (!ready || !player || !healthy(player) || blocked() || reduced.matches) return;
    button.dataset.motionRuns = String(Number(button.dataset.motionRuns) + 1);
    setState('playing');
    try { player.playSegments([0, end], true); }
    catch { fail(); }
  }
  function loaded(instance) {
    if (ready || !healthy(instance) || !renderRest(instance)) return;
    scheduleFrame(() => {
      if (ready || !healthy(instance)) return;
      ready = true;
      fallback.hidden = true; container.hidden = false;
      button.dataset.motionReady = 'true';
      if (pending) replay();
      pending = false;
    });
  }
  async function load() {
    const id = ++generation;
    try {
      const [module, raw] = await Promise.all([loadRuntime(), loadData(button.dataset.url)]);
      if (!active() || id !== generation) return;
      // Lottie mutates timeline data; each instance owns a fresh object.
      const data = normalizeAnimation(structuredClone(raw));
      const instance = module.default.loadAnimation({container, renderer: 'svg', loop: false, autoplay: false, animationData: data});
      player = instance;
      instance.addEventListener('DOMLoaded', () => loaded(instance));
      instance.addEventListener('data_failed', () => fail(instance));
      instance.addEventListener('error', () => fail(instance));
      instance.addEventListener('complete', () => renderRest(instance));
      instance.addEventListener('enterFrame', event => {
        if (healthy(instance)) button.dataset.motionFrame = String(event.currentTime);
      });
      if (instance.isLoaded) loaded(instance);
    } catch { if (active() && id === generation) fail(); }
  }
  function click() {
    if (!active() || failed || blocked() || reduced.matches) return;
    if (!ready) pending = true;
    else replay();
  }
  function motionChanged() {
    if (reduced.matches) { pending = false; if (ready) renderRest(); }
  }
  button.addEventListener('click', click);
  button.addEventListener('motion-activate', click);
  reduced.addEventListener('change', motionChanged);
  const observe = options.observe ?? (callback => {
    const observer = new MutationObserver(callback);
    observer.observe(document.documentElement, {childList: true, subtree: true, attributes: true, attributeFilter: ['data-motion']});
    return observer;
  });
  const observer = observe(() => { if (!active()) cleanup(); });
  function cleanup() {
    if (!alive) return;
    alive = false; generation++; pending = false; ready = false;
    observer.disconnect();
    button.removeEventListener('click', click);
    button.removeEventListener('motion-activate', click);
    reduced.removeEventListener('change', motionChanged);
    player?.destroy(); player = undefined;
    fallback.hidden = false; container.hidden = true;
  }
  void load();
  return cleanup;
}
