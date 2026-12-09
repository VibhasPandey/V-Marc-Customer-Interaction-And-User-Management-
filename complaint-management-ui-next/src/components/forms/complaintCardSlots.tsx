import { Lightbulb } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { cx, spanAll } from '@/config/requestFormStyles';
import { categories, categoryRouting } from '@/config/forms/categories';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';

const categoriesByNature: Record<string, string[]> = {
  Complaint: ['FMEG', 'Coupon', 'Marcomm'],
  Enquiry: ['FMEG', 'Enquiry', 'MVCC', 'GEM', 'Marcomm', 'Other'],
};

const natureOptions = ['Complaint', 'Enquiry'];
const hiddenCategories = new Set(['Verticals', 'Credit Note']);

/** Card 4 nature toggle; changing it keeps only a compatible category selected. */
export function NaturePicker({ tip }: { tip: string }) {
  const { form, update, errorFor, isRequired, readOnly } = useRequestFormContext();

  return (
    <div className="flex min-w-0 flex-wrap items-end gap-4">
      <div className="min-w-0 shrink-0" role="group" aria-labelledby="nature-label">
        <p id="nature-label" className="mb-1.5 flex items-center gap-0.5 text-xs font-semibold leading-4 text-qm-text">
          Nature
          {isRequired('nature') && <span aria-hidden className="text-qm-error">*</span>}
          <span className="sr-only"> (required)</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {natureOptions.map((nature) => {
            const selected = form.nature === nature;
            const category = categoriesByNature[nature].includes(form.category) ? form.category : '';
            const requestSubType = category === 'FMEG' ? (nature === 'Complaint' ? 'Repair/Replacement' : 'Other Query') : '';
            const redirectTo = category
              ? category === 'FMEG' && requestSubType === 'Repair/Replacement'
                ? 'Service Team'
                : categoryRouting[category]
              : '';

            return (
              <Button
                key={nature}
                id={nature === 'Complaint' ? 'nature' : undefined}
                type="button"
                variant="outline"
                aria-pressed={selected}
                disabled={readOnly}
                className={cx(
                  'h-10 rounded-lg px-4 text-[13px] font-semibold shadow-none transition-colors',
                  selected ? 'border-qm-violet bg-qm-violet text-white hover:bg-qm-violet/90 hover:text-white' : 'border-qm-input bg-qm-card text-qm-text hover:bg-qm-violet-tint hover:text-qm-text',
                )}
                onClick={() => update({ nature, category, requestSubType, redirectTo })}
              >
                {nature}
              </Button>
            );
          })}
        </div>
        {errorFor('nature') && (
          <p id="nature-error" role="alert" className="mt-1.5 text-[11px] font-medium text-qm-error">
            {errorFor('nature')}
          </p>
        )}
      </div>
      <RequirementTip text={tip} />
    </div>
  );
}

/** Card 4 category button group; selecting FMEG also chooses its nature-specific request path. */
export function CategoryPicker({ scrollToDetails }: { scrollToDetails: () => void }) {
  const { form, update, errorFor, isRequired, readOnly } = useRequestFormContext();
  const enabledCategories = categoriesByNature[form.nature] ?? [];
  const visibleCategories = categories.filter(({ name }) => !hiddenCategories.has(name));
  const orderedCategories = [
    ...visibleCategories.filter(({ name }) => enabledCategories.includes(name)),
    ...visibleCategories.filter(({ name }) => !enabledCategories.includes(name)),
  ];

  return (
    <div className="min-w-0 request-category-picker" role="group" aria-labelledby="category-label">
      <p id="category-label" className="mb-1.5 flex items-center gap-0.5 text-xs font-semibold leading-4 text-qm-text">
        Category
        {isRequired('category') && <span aria-hidden className="text-qm-error">*</span>}
        <span className="sr-only"> (required)</span>
      </p>
      <div className="flex flex-wrap justify-start gap-2">
        {orderedCategories.map(({ name: category }) => {
          const selected = form.category === category;
          const disabled = !enabledCategories.includes(category);
          return (
            <Button
              key={category}
              id={category === 'FMEG' ? 'category' : undefined}
              type="button"
              variant="outline"
              aria-pressed={selected}
              disabled={readOnly || disabled}
              className={cx(
                'h-10 rounded-lg px-4 text-[13px] font-semibold shadow-none transition-colors active:scale-[0.98]',
                selected ? 'border-qm-violet bg-qm-violet text-white hover:bg-qm-violet/90 hover:text-white' : 'border-qm-input bg-qm-card text-qm-text hover:bg-qm-violet-tint hover:text-qm-text',
              )}
              onClick={() => {
                const requestSubType = category === 'FMEG'
                  ? form.nature === 'Complaint' ? 'Repair/Replacement' : 'Other Query'
                  : '';
                const redirectTo = category === 'FMEG' && requestSubType === 'Repair/Replacement'
                  ? 'Service Team'
                  : categoryRouting[category];
                update({ category, requestSubType, redirectTo });
                scrollToDetails();
              }}
            >
              {category === 'Enquiry' ? 'Sales Enquiry' : category}
            </Button>
          );
        })}
      </div>
      {errorFor('category') && (
        <p id="category-error" role="alert" className="mt-1.5 text-[11px] font-medium text-qm-error">
          {errorFor('category')}
        </p>
      )}
    </div>
  );
}

/** Card 1 earlier-requests notice, shown once the caller number is complete. */
export function ContactHistoryNotice() {
  const { form, requests } = useRequestFormContext();
  if (form.contactNumber.length !== 10) return null;
  const earlier = requests.filter((request) => request.contactNumber === form.contactNumber);

  return (
    <div className={cx(spanAll, 'rounded-lg border border-qm-blue/20 bg-qm-blue-tint px-3 py-2 text-xs text-qm-text')} role="status">
      This number has {earlier.length} earlier {earlier.length === 1 ? 'request' : 'requests'}, {earlier.filter((request) => request.status !== 'Closed').length} still open.
    </div>
  );
}

/** Card 3 Marketing follow-up status line, shown after "Purchase requirement = Yes". */
export function MarketingFollowUpNotice() {
  const { form } = useRequestFormContext();
  if (form.productRequirement !== 'Yes') return null;

  return (
    <p className={cx(spanAll, 'text-xs text-qm-muted')} role="status">
      This request will also be flagged for Marketing follow-up.
    </p>
  );
}

/** Card 4 lightbulb tip. */
export function RequirementTip({ text }: { text: string }) {
  return (
    <div className="flex min-w-[220px] flex-1 items-start gap-2 rounded-[10px] border border-qm-blue/20 bg-qm-blue-tint px-3 py-2.5 text-xs leading-5 text-qm-text">
      <Lightbulb aria-hidden className="mt-0.5 size-4 shrink-0 text-qm-blue" />
      <span className="text-right">{text}</span>
    </div>
  );
}

/** Card 5 footer: required-field reminder plus the submit-warning line. */
export function RequiredFieldsFooter({ showErrors, hasErrors }: { showErrors: boolean; hasErrors: boolean }) {
  return (
    <p className={cx(spanAll, 'text-xs leading-4 text-qm-muted')} aria-live="polite">
      {showErrors && hasErrors ? (
        <span className="font-semibold text-qm-error">Some required fields need attention. </span>
      ) : null}
      Fields marked <span aria-hidden className="font-bold text-qm-error">*</span>
      <span className="sr-only">with an asterisk</span> are required. Review the details before creating the request.
    </p>
  );
}
