import { useState } from 'react';
import { createInMemoryRequestRepository } from '@/data/inMemoryRequestRepository';
import type { RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';

export function useRequests() {
  const [repository] = useState(createInMemoryRequestRepository);
  const [requests, setRequests] = useState<Request[]>(() => repository.getAll());

  const addRequest = (form: RequestFormData, id: string) => {
    setRequests(repository.add(form, id));
  };

  const updateRequest = (id: string, form: RequestFormData) => {
    setRequests(repository.update(id, form));
  };

  return { requests, addRequest, updateRequest };
}
