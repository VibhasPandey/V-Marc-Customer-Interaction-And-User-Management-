import type { HelpDeskFormData, Requester } from '@/hooks/useHelpDeskFormState';
import type { RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';

export class ApiRequestError extends Error {
  constructor(message: string, public readonly status: number, public readonly requestId?: string) {
    super(message);
    this.name = 'ApiRequestError';
  }
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body = await response.json().catch(() => ({})) as { error?: string; requestId?: string } & T;
  if (!response.ok) throw new ApiRequestError(body.error || `Request failed (${response.status}).`, response.status, body.requestId);
  return body;
}

export const fetchRequests = () => apiRequest<Request[]>('/api/requests');
export const createRequest = (form: RequestFormData, id: string) =>
  apiRequest<Request>('/api/requests', { method: 'POST', body: JSON.stringify({ form, id }) });
export const updateRequest = (form: RequestFormData, id: string) =>
  apiRequest<Request>(`/api/requests/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify({ form }) });
export const generateRequestId = (type: 'complaint' | 'enquiry') =>
  apiRequest<{ requestId: string }>('/api/requests/next-id', { method: 'POST', body: JSON.stringify({ type }) });

export const createHelpDeskTicket = (form: HelpDeskFormData, ticketId: string, requester: Requester) =>
  apiRequest<{ ticketId: string }>('/api/help-desk', { method: 'POST', body: JSON.stringify({ ticketId, form, requester }) });
export const fetchHelpDeskTickets = () => apiRequest<Array<{
  ticketId: string; form: HelpDeskFormData; requester: Requester; createdAt: string;
}>>('/api/help-desk');

export type MasterOptionMap = Record<string, Record<string, string[]>>;
export const fetchMasterOptions = () => apiRequest<MasterOptionMap>('/api/masters/options');
export const saveMasterOptions = (key: string, options: string[], parent?: string) =>
  apiRequest<{ ok: true }>('/api/masters/options', { method: 'PUT', body: JSON.stringify({ key, parent, options }) });
