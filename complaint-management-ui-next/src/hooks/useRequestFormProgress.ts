import type { RequestFormData } from '@/lib/requestForm';

type UseRequestFormProgressOptions = {
  missing: Partial<Record<keyof RequestFormData, boolean>>;
  requiredFields: Array<keyof RequestFormData>;
  phoneError: string;
};

export function useRequestFormProgress({ missing, requiredFields, phoneError }: UseRequestFormProgressOptions) {
  const total = requiredFields.length;
  const completed = requiredFields.filter((field) =>
    field === 'contactNumber' ? !phoneError : !missing[field],
  ).length;

  const locationDone = !missing.state && !missing.district && !missing.city && !missing.cityOther;
  const checklist = [
    { label: 'Confirm caller contact details', done: !missing.callerName && !missing.callerType && !missing.callerTypeOther && !phoneError },
    { label: 'Select the caller\u2019s location', done: locationDone },
    { label: 'Choose the category and routing', done: !missing.category && !missing.redirectTo },
    { label: 'Describe the issue', done: !missing.description },
  ];

  const tip = 'Choose a category to set the default route. You can change it.';

  return { total, completed, checklist, tip };
}
