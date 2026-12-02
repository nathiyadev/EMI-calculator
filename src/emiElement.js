// Registers <emi-calculator> as a native custom element wrapping the React component.
// Usage: import './emiElement'; then <emi-calculator amount="500000" rate="9.5" tenure="5" unit="years">
import React from 'react';
import { createRoot } from 'react-dom/client';
import EmiCalculator from './EmiCalculator';

if (!customElements.get('emi-calculator')) {
  class EmiCalculatorElement extends HTMLElement {
    connectedCallback() {
      const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' });
      const num = (n, d) => (this.hasAttribute(n) ? Number(this.getAttribute(n)) : d);
      this._root = this._root || createRoot(shadow);
      this._root.render(
        React.createElement(EmiCalculator, {
          defaultAmount: num('amount', 500000),
          defaultRate: num('rate', 9.5),
          defaultTenure: num('tenure', 5),
          defaultUnit: this.getAttribute('unit') || 'years',
        })
      );
    }
    disconnectedCallback() {
      this._root?.unmount();
      this._root = null;
    }
  }
  customElements.define('emi-calculator', EmiCalculatorElement);
}
