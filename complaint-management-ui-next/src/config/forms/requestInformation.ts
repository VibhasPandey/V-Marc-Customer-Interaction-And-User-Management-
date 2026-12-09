import type { FieldDef } from './types';

/**
 * The request-information strip above the form. Entries with a `fixedValue` or with
 * `readOnly` are rendered as static text, the rest stay editable.
 */
export const requestInformationFields: Array<FieldDef> = [
  { id: 'requestId', label: 'Request ID', control: 'text' },
  { id: 'openDate', label: 'Open date and time', control: 'datetime-local' },
  { id: 'createdBy', label: 'Created by', control: 'text' },
  { id: 'ticketStatus', label: 'Initial status', control: 'text', readOnly: true, fixedValue: 'Open' },
  { id: 'sourceRef', label: 'Call or chat reference', control: 'text', readOnly: true },
];
