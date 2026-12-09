import { sectionsForCategory } from '@/config/forms/categories';
import { complaintSections } from '@/config/forms/complaint';
import { callerLocationSections } from '@/config/forms/callerLocation';
import { resolve, type Ctx, type SectionDef } from '@/config/forms/types';

import type { FormType, RequestFormData } from './model.ts';

/**
 * Plan 4.6: the config is the only place that decides what is required. Every card the
 * complaint form can render is walked in rendering order, and a field counts as required
 * when it is visible and its `required` resolves to true. Slots that own a control
 * (`category`, `requestSubType`) declare their ids on the section's `extras` entry.
 */
const complaintSectionsFor = (c: Ctx): Array<SectionDef> => [
  ...Object.values(callerLocationSections),
  ...Object.values(complaintSections),
  ...sectionsForCategory(c.form.category),
];

export function getRequiredFields(
  formType: FormType,
  form: RequestFormData,
): Array<keyof RequestFormData> {
  const c: Ctx = { form, formType };
  const ids = complaintSectionsFor(c).flatMap((section) => {
    if (section.visible && !section.visible(c)) return [];
    const fields = section.fields
      .filter((def) => (!def.visible || def.visible(c)) && resolve(def.required ?? false, c))
      .map((def) => def.id);
    const slots = (section.extras ?? [])
      .filter((extra) => !extra.visible || extra.visible(c))
      .flatMap((extra) => extra.required ?? []);
    return [...fields, ...slots];
  });
  return Array.from(new Set(ids));
}

/** Only required keys are reported; an absent key means "not required here". */
export function getMissingFields(
  formType: FormType,
  form: RequestFormData,
): Partial<Record<keyof RequestFormData, boolean>> {
  const required = getRequiredFields(formType, form);
  return Object.fromEntries(
    required.map((key) => [key, !String(form[key] ?? '').trim()]),
  ) as Partial<Record<keyof RequestFormData, boolean>>;
}

export function isRequiredField(field: keyof RequestFormData, formType: FormType, form: RequestFormData) {
  return getRequiredFields(formType, form).includes(field);
}
