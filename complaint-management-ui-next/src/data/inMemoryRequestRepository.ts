import { demoRequests } from '@/data/demoRequests';
import { createRequest } from '@/domain/requests/createRequest';
import type { RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';

export type RequestRepository = {
  getAll: () => Request[];
  add: (form: RequestFormData, id: string) => Request[];
  update: (id: string, form: RequestFormData) => Request[];
};

export function createInMemoryRequestRepository(): RequestRepository {
  let requests = [...demoRequests];

  return {
    getAll: () => requests,
    add: (form, id) => {
      requests = [createRequest(form, id), ...requests];
      return requests;
    },
    update: (id, form) => {
      requests = requests.map((request) => {
        if (request.id !== id) return request;

        const updatedRequest = createRequest(form, id);
        return {
          ...updatedRequest,
          ageHours: request.ageHours,
          createdLabel: request.createdLabel,
          reopened: request.reopened || (request.status === 'Closed' && updatedRequest.status === 'Open'),
        };
      });
      return requests;
    },
  };
}
