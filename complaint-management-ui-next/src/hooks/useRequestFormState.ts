import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  addHoursLocal,
  getMissingFields,
  getPhoneError,
  getRequiredFields,
  initialForm,
  localDateTimeNow,
  type FormType,
  type RequestFormData,
} from '@/lib/requestForm';
import { ApiRequestError, generateRequestId } from '@/lib/apiClient';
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
    requestId: '',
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
  const [idRefreshToken, setIdRefreshToken] = useState(0);
  const idGenerationRef = useRef<{ key: string; promise: ReturnType<typeof generateRequestId> } | null>(null);

  useEffect(() => {
    if (editMode || initialValues) return;
    let active = true;
    const type = formData.nature === 'Enquiry' ? 'enquiry' : 'complaint';
    const key = `${type}:${idRefreshToken}`;
    if (idGenerationRef.current?.key !== key) {
      idGenerationRef.current = { key, promise: generateRequestId(type) };
    }
    const generation = idGenerationRef.current;
    if (!generation) return;
    setSubmitError('');
    setFormData((previous) => ({ ...previous, requestId: '' }));
    generation.promise.then(({ requestId }) => {
      if (active) setFormData((previous) => ({ ...previous, requestId }));
    }).catch((error) => {
      if (active) setSubmitError(error instanceof Error ? error.message : 'Could not generate a Request ID.');
    });
    return () => { active = false; };
  }, [editMode, initialValues, idRefreshToken, formData.nature]);

  const update = (patch: Partial<RequestFormData>) => {
    setFormData((previous) => ({
      ...previous,
      ...patch,
      ...(patch.nature !== undefined && patch.nature !== previous.nature ? { requestId: '' } : {}),
    }));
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

  const reportSubmitError = (error: unknown) => {
    if (error instanceof ApiRequestError && error.requestId) {
      setFormData((previous) => ({ ...previous, requestId: error.requestId! }));
      setSubmitError(error.message);
      return;
    }
    setSubmitError(error instanceof Error ? error.message : 'Could not save the request.');
  };

  const reset = () => {
    if (!confirmReset(isDirty)) return;
    setFormData(makeInitial());
    setShowErrors(false);
    setPhoneTouched(false);
    setIdRefreshToken((value) => value + 1);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setShowErrors(true);
    setSubmitError('');
    if (!formData.requestId) {
      setSubmitError('A Request ID is not available yet. Check the database connection and try again.');
      return;
    }
    if (editMode) {
      if (!hasErrors) {
        try { await onCreated(formData, formData.requestId); }
        catch (error) { reportSubmitError(error); }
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

    const newId = formData.requestId;

    try { await onCreated(formData, newId); }
    catch (error) { reportSubmitError(error); }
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
