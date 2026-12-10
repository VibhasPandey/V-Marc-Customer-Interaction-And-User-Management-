import { MessageSquareText } from 'lucide-react';

import { digitsOnly } from '../types';
import { masterOptionSeeds } from '@/data/masterOptionSeeds';
import type { CategoryDef } from './shared';

const solutionsByIssue = masterOptionSeeds['complaint.coupon.relevantSolution'];

export const coupon: CategoryDef = {
  name: 'Coupon',
  routesTo: 'Handled at HR Desk',
  sections: [
    {
      id: 'couponDetails',
      n: 3,
      accent: 'blue',
      icon: MessageSquareText,
      title: 'Request details',
      description: 'Add the information needed to resolve this request.',
      fields: [
        {
          id: 'couponIssueType',
          label: 'Issue type',
          control: 'select',
          required: true,
          options: masterOptionSeeds['complaint.coupon.issueType']['*'],
          masterOptionKey: 'complaint.coupon.issueType',
          placeholder: 'Select issue',
          sideEffects: () => ({ relevantSolution: '' }),
        },
        {
          id: 'relevantSolution',
          label: 'Relevant Solutions',
          control: 'select',
          options: (c) => solutionsByIssue[c.form.couponIssueType] ?? [],
          masterOptionKey: 'complaint.coupon.relevantSolution',
          masterOptionParent: (c) => c.form.couponIssueType,
          placeholder: 'Select an issue type first',
          readOnly: (c) => !c.form.couponIssueType,
        },
        {
          id: 'couponCode',
          label: 'Coupon Serial no.',
          control: 'textarea',
          required: (c) =>
            ['Non-functioning', 'Code already used', 'Points not credited', 'Redemption or payout delay'].includes(
              c.form.couponIssueType,
            ),
          placeholder: 'Enter one or more codes (optional for this issue)',
        },
        {
          id: 'registeredMobile',
          label: 'Registered mobile in loyalty app',
          control: 'tel',
          inputMode: 'numeric',
          sanitize: digitsOnly(10),
          required: true,
          placeholder: '10-digit mobile number',
        },
        {
          id: 'programme',
          label: 'Channel Partner',
          control: 'text',
          placeholder: 'Optional',
          defaultValue: () => 'Utsav',
          readOnly: true,
        },
        
        { id: 'pointsClaimed', label: 'Gifted points', control: 'number', min: '0', placeholder: 'Optional' },
        {
          id: 'kycStatus',
          label: 'KYC status shown in app',
          control: 'select',
          options: masterOptionSeeds['complaint.coupon.kycStatus']['*'],
          masterOptionKey: 'complaint.coupon.kycStatus',
          placeholder: 'Select status (optional)',
        },
      ],
    },
  ],
};
