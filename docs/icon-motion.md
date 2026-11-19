# Icon motion

A brief action can acknowledge a deliberate activation. Start at the static resting image; play only in response to click, tap, Enter or Space, restart on another activation, then return to rest. Do not play on hover, focus, current selection or page load. Keep an accessible visible label and treat the artwork as decorative. Respect reduced motion before loading, while loading and during playback; changing the preference must not resume an old action.

The [live specimens](../../foundations/icon-motion/) use six LottieFiles Generative Icons (MIT), pinned to upstream commit `1cc0ad00af2cad7ca109cbafa621a7693f0654f7`. The source files and license are in `catalog/src/assets/icon-motion/`. The manifest records upstream source hashes as provenance and separately records hashes of the local files; these are not a claim of byte identity. Resting previews were rendered from the same markers. Each preview is a separate SVG document to isolate mask IDs.

The catalog's private player loads only on the motion page, parses fresh JSON for each instance, supplies missing zero mask expansion and converts animated single-keyframe tracks to constants for player compatibility. It preserves authored paths, masks and easing. It keeps the static fallback visible until the rest frame renders and leaves it visible on failure. Applications own their implementation and dependencies. The private player uses lottie-web 5.13.0; its MIT notice is retained beside the artwork notice.

## DOM recipe

```js
// `createPlayer` is the application's own loader. It must resolve after the
// resting frame has rendered and reject on import, network or renderer errors.
function wireIcon(button, createPlayer) {
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  let player, pending = false, alive = true;
  const blocked = () => button.disabled || button.getAttribute('aria-disabled') === 'true' || button.getAttribute('aria-busy') === 'true' || button.dataset.loading === 'true';
  const activate = () => {
    if (blocked() || media.matches) return;
    if (player) player.replayToRest(); else pending = true;
  };
  const change = () => { if (media.matches) { pending = false; player?.stopAtRest(); } };
  button.addEventListener('click', activate); // native button handles keyboard and touch
  media.addEventListener('change', change);
  createPlayer().then(instance => {
    if (!alive) { instance.destroy(); return; }
    player = instance;
    if (pending && !media.matches && !blocked()) instance.replayToRest();
    pending = false;
  }).catch(() => { pending = false; }); // retain static fallback
  return () => { alive = false; pending = false; button.removeEventListener('click', activate); media.removeEventListener('change', change); player?.destroy(); };
}
```

In React, attach the recipe to a native button and clean it up whenever its icon changes:

```jsx
const ref = useRef(null);
useEffect(() => wireIcon(ref.current, () => createPlayer(icon)), [icon]);
return <button ref={ref}><span aria-hidden="true">{/* resting artwork */}</span> Settings</button>;
```

A real loader should use a generation guard for pending asynchronous work, destroy only its own player, keep its fallback until the rest frame is drawn, and handle renderer errors. Do not expose a shared global player or reuse a mutated animation data object.
