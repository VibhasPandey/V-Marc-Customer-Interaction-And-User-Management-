import { MessageSquareText } from 'lucide-react';

import { digitsOnly } from '../types';
import type { CategoryDef } from './shared';

const solutionsByIssue: Record<string, string[]> = {
  'Non-functioning': ['Retry scanning the code', 'Check app and network connection', 'Verify the code is valid', 'Escalate for technical support'],
  'Pending KYC': ['Complete KYC in the app', 'Upload the requested documents', 'Check KYC status later', 'Escalate for KYC support'],
  'Not received': ['Check the registered mobile number', 'Verify eligibility', 'Request the coupon to be resent', 'Escalate for support'],
  'Code already used': ['Check redemption history', 'Verify the coupon code', 'Escalate for code verification'],
  'Points not credited': ['Refresh the points balance', 'Verify scan status', 'Allow processing time', 'Escalate for points review'],
  'KYC rejected': ['Review the rejection reason', 'Correct details and resubmit KYC', 'Escalate for KYC review'],
  'Redemption or payout delay': ['Check redemption status', 'Verify payout details', 'Allow processing time', 'Escalate for payout support'],
  Other: ['Provide guidance', 'Arrange a follow-up', 'Escalate for support'],
};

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
          options: ['Non-functioning', 'Pending KYC', 'Not received', 'Code already used', 'Points not credited', 'KYC rejected', 'Redemption or payout delay', 'Other'],
          placeholder: 'Select issue',
          sideEffects: () => ({ relevantSolution: '' }),
        },
        {
          id: 'relevantSolution',
          label: 'Relevant Solutions',
          control: 'select',
          options: (c) => solutionsByIssue[c.form.couponIssueType] ?? [],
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
          options: ['Pending', 'Rejected', 'Approved'],
          placeholder: 'Select status (optional)',
        },
      ],
    },
  ],
};
