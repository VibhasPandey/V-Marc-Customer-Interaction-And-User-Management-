import { useState, type FormEvent } from 'react';
import {
  addHoursLocal,
  createRequestId,
  getMissingFields,
  getPhoneError,
  getRequiredFields,
  initialForm,
  localDateTimeNow,
  type FormType,
  type RequestFormData,
} from '@/lib/requestForm';
import { confirmReset, focusFirstInvalid } from '@/lib/formUtils';

type UseRequestFormStateOptions = {
  formType: FormType;
  onCreated: (form: RequestFormData, id: string) => void | Promise<void>;
  initialValues?: RequestFormData;
  editMode?: boolean;
};

const makeInitial = (): RequestFormData => {
  const now = localDateTimeNow();
  return {
    ...initialForm,
    requestId: createRequestId(),
    openDate: now,
    sentToPartnerAt: now,
    complaintDate: now.slice(0, 10),
    complaintFollowUpDate: addHoursLocal(now, 48),
  };
};

export function useRequestFormState({ formType, onCreated, initialValues, editMode = false }: UseRequestFormStateOptions) {
  const [formData, setFormData] = useState(() => initialValues ?? makeInitial());
  const [showErrors, setShowErrors] = useState(false);
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const update = (patch: Partial<RequestFormData>) => {
    setFormData((previous) => ({ ...previous, ...patch }));
  };

  const phoneError = getPhoneError(formData.contactNumber);
  const missing = getMissingFields(formType, formData);
  const requiredKeys = getRequiredFields(formType, formData);
  const hasErrors = editMode
    ? !formData.ticketStatus || (formData.ticketStatus === 'Pending At' && !formData.pendingAssignee.trim())
    : Object.values(missing).some(Boolean) || !!phoneError;
  const isDirty = (Object.keys(initialForm) as (keyof RequestFormData)[]).some(
    (key) =>
      key !== 'openDate' &&
      key !== 'complaintDate' &&
      key !== 'complaintFollowUpDate' &&
      formData[key] !== initialForm[key],
  );

  const errorFor = (key: keyof RequestFormData) =>
    showErrors && (editMode
      ? (key === 'ticketStatus' ? !formData.ticketStatus : key === 'pendingAssignee' && formData.ticketStatus === 'Pending At' && !formData.pendingAssignee.trim())
      : missing[key]) ? 'This field is required' : '';

  const reset = () => {
    if (!confirmReset(isDirty)) return;
    setFormData(makeInitial());
    setShowErrors(false);
    setPhoneTouched(false);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setShowErrors(true);
    setSubmitError('');
    if (editMode) {
      if (!hasErrors) {
        try { await onCreated(formData, formData.requestId || createRequestId()); }
        catch (error) { setSubmitError(error instanceof Error ? error.message : 'Could not save the request.'); }
      }
      return;
    }
    setPhoneTouched(true);

    if (hasErrors) {
      const firstInvalid = requiredKeys.find((key) =>
        key === 'contactNumber' ? !!phoneError : missing[key],
      );
      focusFirstInvalid(firstInvalid);
      return;
    }

    const newId = formData.requestId || createRequestId();

    try { await onCreated(formData, newId); }
    catch (error) { setSubmitError(error instanceof Error ? error.message : 'Could not save the request.'); }
  };

  return {
    formData,
    update,
    showErrors,
    phoneTouched,
    setPhoneTouched,
    phoneError,
    missing,
    requiredKeys,
    hasErrors,
    submitError,
    errorFor,
    reset,
    submit,
  };
}
