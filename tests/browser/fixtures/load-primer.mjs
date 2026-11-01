/** App-owned boundary: the hosted loader itself can fail before its global exists. */
export function loadPrimer(url, timeoutMs = 1200) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const script = document.createElement('script');
    const finish = (error, result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.onload = null;
      script.onerror = null;
      if (error) reject(error); else resolve(result);
    };
    const timer = setTimeout(() => finish(new Error('Primer startup timed out.')), timeoutMs);
    script.src = url;
    script.async = true;
    script.onerror = () => finish(new Error('Primer loader could not load.'));
    script.onload = () => {
      const api = window.Primer;
      if (!api?.ready) { finish(new Error('Primer loader did not expose readiness.')); return; }
      api.ready.then(result => finish(null, result), error => finish(error));
    };
    document.head.appendChild(script);
  });
}
