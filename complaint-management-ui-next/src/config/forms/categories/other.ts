import { MessageSquareText } from 'lucide-react';

import type { CategoryDef } from './shared';

export const other: CategoryDef = {
  name: 'Other',
  routesTo: 'Handled at HR Desk',
  sections: [
    {
      id: 'otherDetails',
      n: 3,
      accent: 'blue',
      icon: MessageSquareText,
      title: 'Request details',
      description: 'Add the information needed to resolve this request.',
      fields: [
        {
          id: 'otherTopic',
          label: 'Topic',
          control: 'text',
          required: true,
          placeholder: 'Short title for the request',
        },
      ],
    },
  ],
};
