import { Route, Send } from 'lucide-react';

import { addHoursLocal, localDateTimeNow } from '@/lib/requestForm/helpers';
import { redirectOptions } from './categories';
import type { SectionDef } from './types';

const repairPathActive = (category: string, requestSubType: string) =>
  ['FMEG', 'Verticals'].includes(category) && requestSubType === 'Repair/Replacement';

/** Complaint cards 4 and 5: request type and routing. */
export const complaintSections = {
  requestType: {
    id: 'requestType',
    n: 2,
    accent: 'violet',
    icon: Route,
    title: 'Request type',
    description: 'Choose a category to show the relevant request details.',
    fields: [
      {
        id: 'priority',
        label: 'Priority',
        control: 'select',
        options: ['Normal', 'High', 'Urgent'],
        placeholder: 'Select priority',
        required: true,
      },
      { id: 'attachments', label: 'Attachment', control: 'file' },
    ],
    extras: [
      { slot: 'naturePicker', required: ['nature'], before: 'attachments' },
      { slot: 'categoryPicker', required: ['category'], before: 'attachments' },
    ],
  },
  routing: {
    id: 'routing',
    n: (c) => !c.form.category
      ? 3
      : c.form.category === 'FMEG' && c.form.requestSubType === 'Repair/Replacement'
        ? 5
        : 4,
    accent: 'slate',
    icon: Send,
    title: 'Routing & follow-up',
    description: 'Choose where this request goes and when to follow up.',
    fields: [
      {
        id: 'redirectTo',
        label: 'Redirect to',
        control: 'select',
        options: Array.from(new Set([...redirectOptions, 'Service Team'])),
        placeholder: 'Select a category first',
        required: true,
        readOnly: (c) => !c.form.category,
      },
      {
        id: 'complaintFollowUpDate',
        label: (c) =>
          repairPathActive(c.form.category, c.form.requestSubType)
            ? 'Follow-up due (48 hours after partner dispatch)'
            : 'Follow-up date',
        control: 'datetime-local',
        defaultValue: () => addHoursLocal(localDateTimeNow(), 48),
        readOnly: (c) => repairPathActive(c.form.category, c.form.requestSubType),
      },
      {
        id: 'ticketStatus',
        label: 'Ticket status',
        control: 'select',
        options: ['Open', 'Pending At', 'Closed'],
        placeholder: 'Select status',
      },
      {
        id: 'pendingAssignee',
        label: 'Pending at',
        control: 'text',
        placeholder: 'Enter assignee',
        required: true,
        visible: (c) => c.form.ticketStatus === 'Pending At',
      },
    ],
    extras: [{ slot: 'requirementNotices' }],
  },
} satisfies Record<string, SectionDef>;
