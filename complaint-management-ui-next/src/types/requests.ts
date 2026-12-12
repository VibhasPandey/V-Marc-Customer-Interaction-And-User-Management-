import type { RequestFormData } from '@/lib/requestForm';

export type Status = 'Open' | 'Pending at' | 'Closed';

export type Request = {
  id: string;
  callerName: string;
  callerType: string;
  contactNumber: string;
  city: string;
  category: string;
  redirectTo: string;
  pendingAssignee?: string;
  description: string;
  status: Status;
  reopened?: boolean;
  createdAt?: string;
  updatedAt?: string;
  ageHours: number;
  createdLabel: string;
  formData?: RequestFormData;
};
