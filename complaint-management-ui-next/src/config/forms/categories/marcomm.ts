import { MessageSquareText } from 'lucide-react';

import type { CategoryDef } from './shared';
import { masterOptionSeeds } from '@/data/masterOptionSeeds';

const marcommOptions = masterOptionSeeds['complaint.marcomm.issueType']['*'];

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
          options: masterOptionSeeds['product.marcomm.item']['*'],
          sideEffects: () => ({ marcommIssue: '', marcommRequirement: '' }),
          masterOptionKey: 'product.marcomm.item',
          placeholder: 'Select item',
        },
        {
          id: 'marcommIssue',
          label: 'Issue',
          control: 'select',
          required: true,
          options: marcommOptions,
          masterOptionKey: 'complaint.marcomm.issueType',
          masterOptionParent: (c) => c.form.marcommItem,
          placeholder: 'Select issue',
          visible: (c) => c.form.nature === 'Complaint',
        },
        {
          id: 'marcommRequirement',
          label: 'Requirement',
          control: 'select',
          required: true,
          options: marcommOptions,
          masterOptionKey: 'enquiry.marcomm.requirement',
          masterOptionParent: (c) => c.form.marcommItem,
          placeholder: 'Select requirement',
          visible: (c) => c.form.nature === 'Enquiry',
        },
        { id: 'marcommSize', label: 'Size', control: 'text', placeholder: 'Optional' },
        { id: 'marcommDate', label: 'Date installed or ordered', control: 'date' },
      ],
    },
  ],
};
