import { useMemo, type ReactNode } from 'react';

import { getRequiredFields, type RequestFormData } from '@/lib/requestForm';
import { RequestFormContext, type RequestFormContextValue } from '@/hooks/useRequestFormContext';

type RequestFormProviderProps = {
  value: Omit<RequestFormContextValue, 'isRequired'>;
  children: ReactNode;
};

export default function RequestFormProvider({ value, children }: RequestFormProviderProps) {
  const { form, formType } = value;
  const required = useMemo(
    () => new Set<keyof RequestFormData>(getRequiredFields(formType, form)),
    [formType, form],
  );
  const contextValue = useMemo<RequestFormContextValue>(
    () => ({ ...value, isRequired: (field) => required.has(field) }),
    [value, required],
  );

  return <RequestFormContext.Provider value={contextValue}>{children}</RequestFormContext.Provider>;
}
