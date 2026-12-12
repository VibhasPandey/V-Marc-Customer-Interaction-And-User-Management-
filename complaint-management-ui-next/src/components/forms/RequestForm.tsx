import React, { useRef } from 'react';

import { type FormType, type RequestFormData } from '@/lib/requestForm';
import { cx, enter, pageGutter } from '@/config/requestFormStyles';
import { RequestChecklist } from './RequestSidebar';

import type { Request } from '@/types/requests';
import { useRequestFormState } from '@/hooks/useRequestFormState';
import { useRequestFormProgress } from '@/hooks/useRequestFormProgress';
import RequestInformationBand from './RequestInformationBand';
import ComplaintCallerLocationCards from './ComplaintCallerLocationCards';
import ComplaintCommonCards from './ComplaintCommonCards';
import ComplaintRoutingCard from './ComplaintRoutingCard';
import ComplaintCategoryDetails from './ComplaintCategoryDetails';
import FormActionBar from './FormActionBar';
import RequestFormProvider from './FormContext';
import { useAutoScrollFormFocus } from '@/hooks/useAutoScrollFormFocus';

export type { RequestFormData };

type RequestFormProps = {
  formType: FormType;
  onCreated: (form: RequestFormData, id: string) => void | Promise<void>;
  onCancel: () => void;
  requests?: Request[];
  /** Page title block shown at the left of the top band (complaint form). */
  heading?: React.ReactNode;
  initialValues?: RequestFormData;
  editMode?: boolean;
};

// ---------- Form ----------
export default function RequestForm({ formType, onCreated, onCancel, requests = [], heading, initialValues, editMode = false }: RequestFormProps) {
  const {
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
    reset: handleReset,
    submit: handleSubmit,
  } = useRequestFormState({ formType, onCreated, initialValues, editMode });
  const detailsRef = useRef<HTMLDivElement>(null);
  const handleFieldFocus = useAutoScrollFormFocus();

  const f = formData;
  const scrollTo = (getTarget: () => HTMLElement | null) => {
    window.requestAnimationFrame(() => {
      const target = getTarget();
      if (!target) return;
      const behavior: ScrollBehavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      target.style.scrollMarginTop = '6rem';
      target.scrollIntoView({ behavior, block: 'start' });
    });
  };
  const err = errorFor;
  const phoneMessage = showErrors || phoneTouched ? phoneError : '';

  const { total: totalRequired, completed: completedRequired, checklist, tip } = useRequestFormProgress({
    missing,
    requiredFields: requiredKeys,
    phoneError,
  });

  return (
    <RequestFormProvider value={{ form: f, formType, update, errorFor: err, requests, phoneMessage, setPhoneTouched, readOnly: editMode }}>
      <form onSubmit={handleSubmit} onFocusCapture={handleFieldFocus} onClickCapture={handleFieldFocus} noValidate className={cx('flex w-full flex-1 flex-col', enter)}>
        {submitError && <p role="alert" className="mx-auto mt-4 w-full max-w-[1500px] px-4 text-sm font-semibold text-red-700">{submitError}</p>}
        <div className={cx('mx-auto w-full  flex-1 pb-8', pageGutter)}>
          <RequestInformationBand heading={heading} completed={completedRequired} total={totalRequired} showProgress={!editMode} />
          <div className="grid items-start gap-5">
            <div className="min-w-0 grid grid-cols-1 items-stretch gap-4 min-[720px]:grid-cols-2 min-[1200px]:grid-cols-3">
              <ComplaintCallerLocationCards />

              <ComplaintCommonCards tip={tip} scrollToDetails={() => scrollTo(() => detailsRef.current)} />

              <ComplaintCategoryDetails detailsRef={detailsRef} scrollTo={scrollTo} />
              <ComplaintRoutingCard showErrors={showErrors} hasErrors={hasErrors} />
            </div>
          </div>
        </div>

        <FormActionBar
          onCancel={onCancel}
          onReset={handleReset}
          submitLabel={editMode ? 'Save updates' : 'Create request'}
          maxWidthClass="max-w-[1500px]"
          leading={editMode ? undefined : <RequestChecklist items={checklist} className="mr-auto max-[899px]:hidden" />}
          showReset={!editMode}
        />
      </form>
    </RequestFormProvider>
  );
}
