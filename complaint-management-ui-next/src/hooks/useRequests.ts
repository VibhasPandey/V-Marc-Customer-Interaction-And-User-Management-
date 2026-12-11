import { useEffect, useState } from 'react';
import { createRequest as postRequest, fetchRequests, updateRequest as putRequest } from '@/lib/apiClient';
import type { RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';

export function useRequests() {
  const [requests, setRequests] = useState<Request[]>([]);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    fetchRequests().then((loaded) => { if (active) { setRequests(loaded); setLoadError(''); } }).catch((error) => {
      console.error('Could not load requests from the API.', error);
      if (active) setLoadError(error instanceof Error ? error.message : 'Could not load requests from the database.');
    });
    return () => { active = false; };
  }, []);

  const addRequest = async (form: RequestFormData, id: string) => {
    const saved = await postRequest(form, id);
    setRequests((current) => [saved, ...current.filter((request) => request.id !== id)]);
  };

  const updateRequest = async (id: string, form: RequestFormData) => {
    const saved = await putRequest(form, id);
    setRequests((current) => current.map((request) => request.id === id ? saved : request));
  };

  return { requests, loadError, addRequest, updateRequest };
}
