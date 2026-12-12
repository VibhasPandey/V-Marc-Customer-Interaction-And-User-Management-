import type { Request } from '@/types/requests';

export function matchesRequestSearch(request: Request, query: string): boolean {
  const normalizedQuery = query.trim().toLocaleLowerCase();
  if (!normalizedQuery) return true;

  const searchableText = [
    request.id,
    request.callerName,
    request.callerType,
    request.contactNumber,
    request.city,
    request.category,
    request.redirectTo,
    request.pendingAssignee,
    request.description,
  ].some((value) => value?.toLocaleLowerCase().includes(normalizedQuery));

  const queryDigits = normalizedQuery.replace(/\D/g, '');
  const phoneDigits = request.contactNumber.replace(/\D/g, '');
  return searchableText || (queryDigits.length > 0 && phoneDigits.includes(queryDigits));
}
