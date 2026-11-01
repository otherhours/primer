import {definePrimerElements} from './define';

declare const __PRIMER_VERSION__: string;
declare const __PRIMER_BUILD_ID__: string;

type Runtime = Readonly<{version: string; buildId: string; elements: readonly string[]}>;
declare global {
  interface Window { PrimerRuntime?: Runtime }
}

const previous = window.PrimerRuntime;
if (previous && (previous.version !== __PRIMER_VERSION__ || previous.buildId !== __PRIMER_BUILD_ID__)) {
  throw new Error(`Primer ${previous.version} is already loaded. Reload before loading ${__PRIMER_VERSION__}.`);
}
definePrimerElements();
if (!previous) {
  window.PrimerRuntime = Object.freeze({
    version: __PRIMER_VERSION__,
    buildId: __PRIMER_BUILD_ID__,
    elements: Object.freeze(['primer-badge']),
  });
}
