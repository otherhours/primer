import {PrimerBadge} from './badge';

declare const __PRIMER_BUILD_ID__: string;

export function definePrimerElements() {
  const existing = customElements.get('primer-badge') as (CustomElementConstructor & {primerBuildId?: string}) | undefined;
  if (existing) {
    if (existing.primerBuildId !== __PRIMER_BUILD_ID__) {
      throw new Error('A different Primer build already registered primer-badge. Reload to change versions.');
    }
    return;
  }
  Object.defineProperty(PrimerBadge, 'primerBuildId', {value: __PRIMER_BUILD_ID__});
  customElements.define('primer-badge', PrimerBadge);
}
