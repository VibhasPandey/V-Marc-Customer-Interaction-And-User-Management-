import { MessageSquareText } from 'lucide-react';

import type { CategoryDef } from './shared';

export const creditNote: CategoryDef = {
  name: 'Credit Note',
  routesTo: 'SAP Team Head / Sales Rep',
  sections: [
    {
      id: 'creditNoteDetails',
      n: 3,
      accent: 'pink',
      icon: MessageSquareText,
      title: 'Request details',
      description: 'Add the information needed to resolve this request.',
      fields: [
        {
          id: 'partyType',
          label: 'Party type',
          control: 'select',
          required: true,
          options: ['Customer', 'Dealer'],
          placeholder: 'Select party type',
        },
        {
          id: 'cnIssue',
          label: 'Issue with the credit note',
          control: 'select',
          required: true,
          options: ['Not received', 'Delayed', 'Amount wrong', 'Not showing in account', 'New credit note request', 'Other'],
          placeholder: 'Select issue',
        },
        {
          id: 'cnReason',
          label: 'Reason',
          control: 'select',
          required: true,
          options: ['Return', 'Rate difference', 'Scheme or discount', 'Damaged or short supply', 'Other'],
          placeholder: 'Select reason',
        },
        { id: 'invoiceNo', label: 'Invoice number', control: 'text', required: true },
        { id: 'invoiceDate', label: 'Invoice date', control: 'date', required: true },
        {
          id: 'cnNumber',
          label: 'Credit note number (if already issued)',
          control: 'text',
          required: (c) => ['Delayed', 'Amount wrong', 'Not showing in account'].includes(c.form.cnIssue),
        },
        { id: 'cnAmount', label: 'Credit note amount (\u20b9)', control: 'number', min: '0', step: '0.01', required: true },
        { id: 'salesRep', label: 'Sales representative', control: 'text' },
        
      ],
    },
  ],
};
