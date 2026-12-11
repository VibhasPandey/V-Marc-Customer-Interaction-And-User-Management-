import type { ReactNode } from 'react';
import { resolve, type FieldDef } from '@/config/forms/types';
import { requestInformationFields } from '@/config/forms/requestInformation';
import type { RequestFormData } from '@/lib/requestForm';
import FieldRenderer from './FieldRenderer';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import { RequestProgress } from './RequestSidebar';

type RequestInformationBandProps = {
  heading?: ReactNode;
  completed: number;
  total: number;
  showProgress?: boolean;
};

function isStaticInfo(definition: FieldDef, form: RequestFormData) {
  const readOnly = resolve(definition.readOnly ?? false, { form });
  return definition.control !== 'select' && definition.control !== 'phone' &&
    (readOnly || definition.fixedValue !== undefined);
}

function getInfoValue(definition: FieldDef, form: RequestFormData) {
  const fixed = definition.fixedValue === undefined ? undefined : resolve(definition.fixedValue, { form });
  const value = String(fixed ?? form[definition.id] ?? '');
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) {
    return new Date(value).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  }
  return value || (definition.id === 'requestId' ? 'Generating...' : '\u2014');
}

export default function RequestInformationBand({ heading, completed, total, showProgress = true }: RequestInformationBandProps) {
  const api = useRequestFormContext();
  const { form } = api;
  return (
    <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-3 pt-5">
      {heading && <div className="min-w-0">{heading}</div>}
      <section aria-label="Request information" className="flex min-w-0 flex-1 flex-wrap items-center gap-x-7 gap-y-2 rounded-xl border border-l-4 border-qm-border border-l-qm-slate bg-qm-card px-4 py-2.5 shadow-[0_1px_2px_rgba(23,36,59,0.05)] dark:shadow-none">
        {requestInformationFields.map((definition) => isStaticInfo(definition, form)
          ? <div key={String(definition.id)} className="min-w-0"><p className="text-[11px] leading-4 text-qm-muted">{resolve(definition.label, { form })}</p><p className="truncate text-[13px] font-bold leading-5 text-qm-text">{getInfoValue(definition, form)}</p></div>
          : <div key={String(definition.id)} className="grid w-44 min-w-0"><FieldRenderer def={definition} api={api} /></div>)}
        {showProgress && <RequestProgress completed={completed} total={total} className="w-full min-[720px]:ml-auto min-[720px]:w-[260px]" />}
      </section>
    </div>
  );
}
