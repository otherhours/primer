/* Primer 0.3.0-dev.0: generated hosted entry. */
(function browserLoader(configuration) {
  'use strict';
  var previous = window.Primer;
  if (previous && previous.ready) {
    if (previous.version === configuration.version && previous.buildId === configuration.buildId) return;
    throw new Error('Primer already requested a different runtime in this document. Reload before changing versions.');
  }
  var resolveReady;
  var rejectReady;
  var ready = new Promise(function (resolve, reject) { resolveReady = resolve; rejectReady = reject; });
  // A consumer may attach its rejection handler after the script finishes.
  ready.catch(function () {});
  var api = {version: configuration.version, buildId: configuration.buildId, status: 'loading', error: null, ready: ready};
  window.Primer = api;
  var settled = false;
  var stylesheet;
  var script;
  var timer;
  function fail(error) {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    api.status = 'failed';
    api.error = error instanceof Error ? error : new Error(String(error));
    if (stylesheet) stylesheet.remove();
    if (script) script.remove();
    rejectReady(api.error);
  }
  function compatible(runtime) {
    return runtime && runtime.version === configuration.version && runtime.buildId === configuration.buildId;
  }
  if (!window.customElements) {
    fail(new Error('Primer requires Custom Elements. Keep the native control.'));
    return;
  }
  if (window.PrimerRuntime && !compatible(window.PrimerRuntime)) {
    fail(new Error('Primer found a conflicting runtime. Reload before changing versions.'));
    return;
  }
  try {
    var currentScript = document.currentScript;
    if (!currentScript || !currentScript.src) throw new Error('Load Primer through its external hosted script URL.');
    var loaderURL = new URL(currentScript.src, document.baseURI);
    var route = loaderURL.pathname.match(/\/(?:channels\/[0-9.]+|releases\/[0-9A-Za-z.+-]+|development\/current)\/primer\.js$/);
    if (!route) throw new Error('Primer loader URL does not identify a distribution directory.');
    var prefix = loaderURL.pathname.slice(0, -route[0].length);
    var base = new URL(prefix + configuration.releasePath, loaderURL);
    var styleLoaded = false;
    var runtimeLoaded = false;
    function complete() {
      if (settled || !styleLoaded || !runtimeLoaded) return;
      if (!compatible(window.PrimerRuntime)) {
        fail(new Error('Primer runtime did not register the requested build.'));
        return;
      }
      settled = true;
      clearTimeout(timer);
      api.status = 'ready';
      resolveReady({version: configuration.version, buildId: configuration.buildId});
    }
    timer = setTimeout(function () { fail(new Error('Primer assets timed out. Keep the native control.')); }, configuration.timeoutMs);
    stylesheet = document.createElement('link');
    stylesheet.rel = 'stylesheet';
    stylesheet.href = new URL('primer-components.css', base).href;
    stylesheet.onload = function () { styleLoaded = true; complete(); };
    stylesheet.onerror = function () { fail(new Error('Primer stylesheet failed to load. Keep the native control.')); };
    script = document.createElement('script');
    script.src = new URL('primer-elements.js', base).href;
    script.async = true;
    script.onload = function () { runtimeLoaded = true; complete(); };
    script.onerror = function () { fail(new Error('Primer runtime failed to load. Keep the native control.')); };
    document.head.appendChild(stylesheet);
    document.head.appendChild(script);
  } catch (error) {
    fail(error);
  }
})({"version":"0.3.0-dev.0","buildId":"cb8c111b9cdedfc45211eda8fc39dae608700d59a08b23cc2b0a05c772df7556","releasePath":"/development/current/","timeoutMs":10000});
