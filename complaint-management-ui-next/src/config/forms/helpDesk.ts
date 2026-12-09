import { ClipboardList } from 'lucide-react';

import { helpDeskDepartments, helpDeskPriorities } from '@/config/helpDesk';
import type { HelpDeskFormData } from '@/hooks/useHelpDeskFormState';
import type { SectionDef } from './types';

/** Help desk card 2: department, priority, summary, description, attachment. */
export const helpDeskRequestSection: SectionDef<HelpDeskFormData> = {
  id: 'request',
  n: 2,
  accent: 'violet',
  icon: ClipboardList,
  title: 'Request',
  description: 'Choose the department and describe what you need.',
  fields: [
    {
      id: 'department',
      label: 'Department',
      control: 'select',
      options: helpDeskDepartments,
      placeholder: 'Select department',
      required: true,
    },
    {
      id: 'priority',
      label: 'Priority',
      control: 'select',
      options: helpDeskPriorities,
      placeholder: 'Select priority',
      required: true,
    },
    {
      id: 'summary',
      label: 'One-line summary',
      control: 'text',
      span: 'all',
      placeholder: 'Briefly summarize the request',
      required: true,
    },
    {
      id: 'description',
      label: 'Detailed description',
      control: 'textarea',
      span: 'all',
      placeholder: 'Describe the request',
      required: true,
    },
    { id: 'attachments', label: 'Attachment', control: 'file' },
  ],
};
