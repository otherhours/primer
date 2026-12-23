import type { HTMLAttributes } from 'react';

interface ExpenseStatusAttributes extends HTMLAttributes<HTMLElement> {
  state?: 'pending' | 'approved' | 'rejected' | string;
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'primer-dialog': HTMLAttributes<HTMLElement>;
      'primer-popover': HTMLAttributes<HTMLElement>;
      'primer-dropdown-menu': HTMLAttributes<HTMLElement>;
      'acme-expense-status': ExpenseStatusAttributes;
    }
  }
}
