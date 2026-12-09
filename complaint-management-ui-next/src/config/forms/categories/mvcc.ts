import { MessageSquareText } from 'lucide-react';

import type { CategoryDef } from './shared';

/** MVCC query details follow the FMEG Other Query pattern, tailored to cable orders. */
export const mvcc: CategoryDef = {
  name: 'MVCC',
  routesTo: 'Handled at HR Desk',
  sections: [
    {
      id: 'mvccDetails',
      n: 3,
      accent: 'blue',
      icon: MessageSquareText,
      title: 'Request details',
      description: 'Add the cable, order, or technical information needed to resolve this query.',
      fields: [
        {
          id: 'queryType',
          label: 'Query type',
          control: 'select',
          required: true,
          options: [
            'Product information',
            'Technical specification or test certificate',
            'Order status',
            'Dispatch or delivery delay',
            'Short supply or packing damage',
            'Rate or price',
            'Product quality concern',
            'Other',
          ],
          placeholder: 'Select query type',
        },
        {
          id: 'orderRef',
          label: 'Order or PO number (optional)',
          control: 'text',
          placeholder: 'Add the order or PO number if applicable',
        },
        {
          id: 'product',
          label: 'Cable or product (optional)',
          control: 'text',
          placeholder: 'e.g. LT power cable',
        },
        {
          id: 'cableSize',
          label: 'Cable size (optional)',
          control: 'text',
          placeholder: 'e.g. 2.5 sq mm',
        },
      ],
    },
  ],
};
