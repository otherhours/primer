/** Browser interfaces; consumers do not need Lit or a Primer npm package. */
export interface PrimerBadgeElement extends HTMLElement {
  tone: 'neutral' | 'accent' | 'critical';
  readonly updateComplete: Promise<boolean>;
}

export interface PrimerRuntimeInfo {
  readonly version: string;
  readonly buildId: string;
  readonly elements: readonly string[];
}

export interface PrimerLoaderInfo {
  readonly version: string;
  readonly buildId: string;
  readonly ready: Promise<Pick<PrimerRuntimeInfo, 'version' | 'buildId'>>;
  readonly status: 'loading' | 'ready' | 'failed';
  readonly error: Error | null;
}

declare global {
  interface HTMLElementTagNameMap { 'primer-badge': PrimerBadgeElement }
  interface Window {
    PrimerRuntime?: PrimerRuntimeInfo;
    Primer?: PrimerLoaderInfo;
  }
}
