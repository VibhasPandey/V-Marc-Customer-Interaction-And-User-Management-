import { MessageSquareText } from 'lucide-react';

import type { CategoryDef } from './shared';

const marcommOptions = ['Damaged', 'Not installed', 'Wrong content', 'New request', 'Removal', 'Payment or claim'];

export const marcomm: CategoryDef = {
  name: 'Marcomm',
  routesTo: 'Marketing Head',
  sections: [
    {
      id: 'marcommDetails',
      n: 3,
      accent: 'blue',
      icon: MessageSquareText,
      title: 'Request details',
      description: 'Add the information needed to resolve this request.',
      fields: [
        {
          id: 'marcommItem',
          label: 'Item',
          control: 'select',
          required: true,
          options: ['Banner', 'Hoarding', 'Wall painting', 'Branding or POP material', 'Catalogue', 'Other'],
          placeholder: 'Select item',
        },
        {
          id: 'marcommIssue',
          label: 'Issue',
          control: 'select',
          required: true,
          options: marcommOptions,
          placeholder: 'Select issue',
          visible: (c) => c.form.nature === 'Complaint',
        },
        {
          id: 'marcommRequirement',
          label: 'Requirement',
          control: 'select',
          required: true,
          options: marcommOptions,
          placeholder: 'Select requirement',
          visible: (c) => c.form.nature === 'Enquiry',
        },
        { id: 'marcommSize', label: 'Size', control: 'text', placeholder: 'Optional' },
        { id: 'marcommDate', label: 'Date installed or ordered', control: 'date' },
      ],
    },
  ],
};
