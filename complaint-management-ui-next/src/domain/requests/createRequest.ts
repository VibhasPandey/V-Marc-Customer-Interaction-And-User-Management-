import { OTHER_CITY } from '@/lib/constants';
import type { RequestFormData } from '@/lib/requestForm';
import type { Request, Status } from '@/types/requests';

function getRequestStatus(form: RequestFormData): Status {
  const statusValue = form.ticketStatus;
  if (statusValue === 'Closed') return 'Closed';
  if (['Pending', 'Pending At'].includes(statusValue)) return 'Pending at';
  return 'Open';
}

export function createRequest(form: RequestFormData, id: string): Request {
  const location = [form.city === OTHER_CITY ? form.cityOther : form.city, form.state]
    .filter(Boolean)
    .join(', ');

  return {
    id,
    callerName: form.callerName,
    callerType: form.callerType === 'Other' ? form.callerTypeOther : form.callerType || 'Customer',
    contactNumber: form.contactNumber,
    city: location,
    category: form.category,
    redirectTo: form.redirectTo,
    pendingAssignee: form.pendingAssignee,
    description: [form.description, form.defectReported, form.initialNotes].filter(Boolean).join('\n\n'),
    status: getRequestStatus(form),
    ageHours: 0,
    createdLabel: 'Just now',
    formData: { ...form, requestId: id },
  };
}
