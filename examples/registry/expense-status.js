import {expenseLabel} from './expense-labels.js';

class ExpenseStatus extends HTMLElement {
  static observedAttributes = ['state'];

  connectedCallback() {
    this.render();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.render();
  }

  render() {
    const label = expenseLabel(this.getAttribute('state'));
    if (this.textContent !== label) this.textContent = label;
  }
}

if (!customElements.get('acme-expense-status')) {
  customElements.define('acme-expense-status', ExpenseStatus);
}
