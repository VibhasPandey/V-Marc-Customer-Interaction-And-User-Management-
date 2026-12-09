import { Button } from '@/components/ui/button';
import { categoryRouting } from '@/config/forms/categories';
import { cx, spanAll } from '@/config/requestFormStyles';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';

const requestPaths = ['Repair/Replacement', 'Other Query'];

/** Card 7 request-path button group; also resets the default route for the chosen path. */
export function RequestPathPicker({ scrollTo }: { scrollTo: (getTarget: () => HTMLElement | null) => void }) {
  const { form, update, readOnly } = useRequestFormContext();
  const visiblePaths =
    form.category === 'FMEG' && form.nature === 'Complaint'
      ? ['Repair/Replacement']
      : form.category === 'FMEG' && form.nature === 'Enquiry'
        ? ['Other Query']
        : requestPaths;

  return (
    <div className={cx(spanAll, 'flex flex-wrap gap-2')} role="group" aria-label="Request path">
      {visiblePaths.map((kind) => (
        <Button
          key={kind}
          type="button"
          variant="outline"
          aria-pressed={form.requestSubType === kind}
          disabled={readOnly}
          className={cx(
            'h-10 rounded-lg px-4 text-[13px] font-semibold',
            form.requestSubType === kind ? 'border-qm-violet bg-qm-violet text-white' : 'border-qm-input bg-qm-card text-qm-text',
          )}
          onClick={() => {
            update({ requestSubType: kind, redirectTo: kind === 'Repair/Replacement' ? 'Service Team' : categoryRouting[form.category] });
            const firstFieldId = kind === 'Repair/Replacement' ? 'productGroup' : 'queryType';
            scrollTo(() => document.getElementById(firstFieldId));
          }}
        >
          {kind}
        </Button>
      ))}
    </div>
  );
}
