import { MessageSquareText } from 'lucide-react';

import type { CategoryDef } from './shared';
import { masterOptionSeeds } from '@/data/masterOptionSeeds';

export const enquiry: CategoryDef = {
  name: 'Enquiry',
  routesTo: 'Handled at HR Desk',
  sections: [
    {
      id: 'enquiryDetails',
      n: 3,
      accent: 'blue',
      icon: MessageSquareText,
      title: 'Request details',
      description: 'Add the information needed to resolve this request.',
      fields: [
        {
          id: 'enquiryType',
          label: 'Enquiry type',
          control: 'select',
          required: true,
          options: masterOptionSeeds['enquiry.enquiry.enquiryType']['*'],
          masterOptionKey: 'enquiry.enquiry.enquiryType',
          placeholder: 'Select enquiry type',
        },
        {
          id: 'productInterest',
          label: 'Product category',
          control: 'text',
          required: true,
          placeholder: 'Enter product or range',
        },
        { id: 'quantity', label: 'Approximate quantity', control: 'number', min: '0', placeholder: 'Optional' },
        {
          id: 'timeline',
          label: 'Requirement timeline',
          control: 'select',
          options: ['Immediate', 'Within a month', 'Later'],
          placeholder: 'Select timeline (optional)',
        },
        {
          id: 'leadSource',
          label: 'Lead source',
          control: 'select',
          required: true,
          options: masterOptionSeeds['enquiry.enquiry.leadSource']['*'],
          masterOptionKey: 'enquiry.enquiry.leadSource',
          placeholder: 'Select lead source',
        },
        {
          id: 'callbackTime',
          label: 'Best time to call back',
          control: 'select',
          options: ['Morning', 'Afternoon', 'Evening', 'Any'],
          placeholder: 'Select callback time (optional)',
          defaultValue: () => 'Any',
        },
        {
          id: 'contactConsent',
          label: 'Consent to be contacted',
          control: 'select',
          required: true,
          options: ['Yes', 'No'],
          placeholder: 'Select Yes or No',
        },
      ],
    },
  ],
};
