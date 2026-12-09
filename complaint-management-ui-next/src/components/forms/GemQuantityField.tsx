import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { controlBase, cx, selectBase } from '@/config/requestFormStyles';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';

/** Optional quantity and unit controls presented as one grouped field. */
export default function GemQuantityField() {
  const { form, update, readOnly } = useRequestFormContext();

  return (
    <div className="min-w-0">
      <Label htmlFor="gemQuantity" className="mb-1.5 flex items-center gap-0.5 text-xs font-semibold leading-4 text-qm-text">
        Quantity <span className="text-qm-muted">(optional)</span>
      </Label>
      <div className="flex min-w-0">
        <Input
          id="gemQuantity"
          type="number"
          min="0"
          value={form.gemQuantity}
          onChange={(event) => update({ gemQuantity: event.target.value })}
          placeholder="Enter quantity"
          aria-label="Quantity"
          className={cx(controlBase, 'rounded-r-none')}
          disabled={readOnly}
        />
        <Select
          value={form.gemQuantityUnit}
          onValueChange={(gemQuantityUnit) => update({ gemQuantityUnit })}
          disabled={readOnly}
        >
          <SelectTrigger id="gemQuantityUnit" aria-label="Quantity unit" className={cx(selectBase, 'w-28 shrink-0 rounded-l-none border-l-0')}>
            <SelectValue placeholder="Unit" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="MTR">MTR</SelectItem>
            <SelectItem value="PCS">PCS</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
