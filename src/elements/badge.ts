import {LitElement, css, html} from 'lit';

/** A short, non-interactive status label. The text must communicate the status. */
export class PrimerBadge extends LitElement {
  static properties = {tone: {type: String, reflect: true}};

  declare tone: 'neutral' | 'accent' | 'critical';

  constructor() {
    super();
    this.tone = 'neutral';
  }

  static styles = css`
    :host { display: inline-flex; vertical-align: middle; }
    span {
      box-sizing: border-box;
      display: inline-flex;
      align-items: center;
      max-width: 100%;
      padding: var(--primer-space-small-300) var(--primer-space-small-200);
      border-radius: var(--primer-radius-base);
      background: var(--primer-color-background-strong);
      color: var(--primer-color-text-base);
      font-family: var(--primer-font-body);
      font-size: var(--primer-font-size-small-100);
      font-weight: var(--primer-font-weight-medium);
      line-height: var(--primer-font-line-height-small);
      overflow-wrap: anywhere;
    }
    :host([tone='accent']) span {
      background: var(--primer-color-accent-fill);
      color: var(--primer-color-accent-on-fill);
    }
    :host([tone='critical']) span {
      background: var(--primer-color-critical-fill);
      color: var(--primer-color-critical-on-fill);
    }
  `;

  render() {
    return html`<span part="label"><slot></slot></span>`;
  }
}
