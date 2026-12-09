import { MessageSquareText } from 'lucide-react';

import type { CategoryDef } from './shared';

/** GEM query details follow the FMEG Other Query pattern, tailored to tenders and contracts. */
export const gem: CategoryDef = {
  name: 'GEM',
  routesTo: 'Handled at HR Desk',
  sections: [
    {
      id: 'gemDetails',
      n: 3,
      accent: 'blue',
      icon: MessageSquareText,
      title: 'Request details',
      description: 'Add the tender, contract, or product information needed to resolve this query.',
      fields: [
        {
          id: 'queryType',
          label: 'Query type',
          control: 'select',
          required: true,
          options: [
            'Bid or tender clarification',
            'Product or specification information',
            'Rate or price',
            'Order status',
            'Dispatch or delivery delay',
            'Short supply or packing damage',
            'Contract or payment query',
            'Other',
          ],
          placeholder: 'Select query type',
        },
        {
          id: 'orderRef',
          label: 'Bid, contract, order, or PO number (optional)',
          control: 'text',
          placeholder: 'Add the relevant GEM reference if applicable',
        },
        {
          id: 'product',
          label: 'Cable or product (optional)',
          control: 'text',
          placeholder: 'Product name or description',
        },
        {
          id: 'cableSize',
          label: 'Cable size (optional)',
          control: 'text',
          placeholder: 'e.g. 2.5 sq mm',
        },
      ],
      extras: [{ slot: 'gemQuantity' }],
    },
  ],
};
