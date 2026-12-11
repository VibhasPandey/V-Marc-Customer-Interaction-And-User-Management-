import { useState, type FormEvent } from 'react';
import type { Requester } from '@/types/helpDesk';
import { confirmReset, focusFirstInvalid } from '@/lib/formUtils';

export type HelpDeskFormData = {
  ticketId: string;
  department: string;
  priority: string;
  summary: string;
  description: string;
  attachments: string;
  expectedDueDate: string;
  followUpMessage: string;
  assignee: string;
  assigneeDepartment: string;
};

export type { Requester } from '@/types/helpDesk';

const requiredKeys = ['department', 'priority', 'summary', 'description'] as const;
type RequiredKey = (typeof requiredKeys)[number];

type UseHelpDeskFormStateOptions = {
  onCreated: (form: HelpDeskFormData, id: string, requester: Requester) => void | Promise<void>;
  requester: Requester;
};

const makeInitial = (): HelpDeskFormData => ({
  ticketId: `HD-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`,
  department: '',
  priority: 'Normal',
  summary: '',
  description: '',
  attachments: '',
  expectedDueDate: '',
  followUpMessage: 'Follow-up message will be available after the ticket is created.',
  assignee: '',
  assigneeDepartment: '',
});

export function useHelpDeskFormState({ onCreated, requester }: UseHelpDeskFormStateOptions) {
  const [form, setForm] = useState(makeInitial);
  const [showErrors, setShowErrors] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const update = (patch: Partial<HelpDeskFormData>) => {
    setForm((previous) => ({ ...previous, ...patch }));
  };
  const isMissing = (key: RequiredKey) => !form[key].trim();
  const isRequired = (key: keyof HelpDeskFormData) =>
    (requiredKeys as readonly string[]).includes(key);
  const errorFor = (key: keyof HelpDeskFormData) =>
    showErrors && isRequired(key) && !form[key].trim() ? 'This field is required' : '';
  const completed = requiredKeys.filter((key) => !isMissing(key)).length;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setShowErrors(true);
    setSubmitError('');
    if (completed < requiredKeys.length) {
      const firstMissing = requiredKeys.find(isMissing);
      focusFirstInvalid(firstMissing);
      return;
    }
    try { await onCreated(form, form.ticketId, requester); }
    catch (error) { setSubmitError(error instanceof Error ? error.message : 'Could not save the Help Desk ticket.'); }
  };

  const reset = () => {
    const isDirty = form.department || form.summary || form.description || form.attachments ||
      form.expectedDueDate || form.assignee || form.priority !== 'Normal';
    if (!confirmReset(Boolean(isDirty))) return;
    setForm(makeInitial());
    setShowErrors(false);
  };

  return { form, update, showErrors, submitError, isMissing, errorFor, isRequired, completed, requiredCount: requiredKeys.length, submit, reset };
}
