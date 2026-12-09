import { createContext, useContext } from 'react';

import type { FormType, RequestFormData } from '@/lib/requestForm';
import type { Request } from '@/types/requests';

export type RequestFormContextValue = {
  form: RequestFormData;
  formType: FormType;
  update: (patch: Partial<RequestFormData>) => void;
  errorFor: (key: keyof RequestFormData) => string;
  isRequired: (field: keyof RequestFormData) => boolean;
  requests: Request[];
  phoneMessage: string;
  setPhoneTouched: (touched: boolean) => void;
  readOnly?: boolean;
  editableSection?: boolean;
};

export const RequestFormContext = createContext<RequestFormContextValue | null>(null);

export function useRequestFormContext() {
  const context = useContext(RequestFormContext);
  if (!context) throw new Error('useRequestFormContext must be used inside RequestFormProvider');
  return context;
}
