import { cx, span2, spanAll } from '@/config/requestFormStyles';
import { resolve, type FieldApi, type FieldDef } from '@/config/forms/types';
import { AreaField, PhoneField, SelectField, TextField } from './requestFormFields';
import { useMasterOptions } from '@/hooks/useMasterOptions';

type FieldRendererProps<D> = { def: FieldDef<D>; api: FieldApi<D> };

/** Renders one config field through the shared field primitives. */
export default function FieldRenderer<D>({ def, api }: FieldRendererProps<D>) {
  const masterOptions = useMasterOptions();
  const { form, update, errorFor, isRequired } = api;
  const ctx = { form, formType: api.formType };
  if (def.visible && !def.visible(ctx)) return null;

  const stored = String(form[def.id] ?? '');
  const value = stored || (def.defaultValue?.(ctx) ?? '');
  const readOnly = api.editableSection ? false : api.readOnly || resolve(def.readOnly ?? false, ctx);
  const change = (raw: string) => {
    const next = def.sanitize?.(raw) ?? raw;
    // The computed key is always a key of D, which TS cannot prove for a generic D.
    update({ [def.id]: next, ...def.sideEffects?.(raw, ctx) } as Partial<D>);
  };
  const common = {
    id: String(def.id),
    label: resolve(def.label, ctx),
    required: isRequired(def.id),
    error: def.error ? def.error(api) : errorFor(def.id),
    wrapperClass: cx(
      `request-field-${String(def.id)}`,
      def.span === 'all' ? spanAll : def.span === '2' ? span2 : undefined,
    ),
  };

  if (def.control === 'select') {
    const configuredOptions = resolve(def.options ?? [], ctx);
    const options = def.masterOptionKey
      ? masterOptions.getOptions(def.masterOptionKey, def.masterOptionParent?.(ctx), configuredOptions)
      : configuredOptions;
    return (
      <SelectField
        {...common}
        value={value}
        onChange={change}
        options={options}
        placeholder={def.placeholder ?? ''}
        disabled={readOnly}
      />
    );
  }

  if (def.control === 'textarea') {
    return (
      <AreaField
        {...common}
        value={value}
        placeholder={def.placeholder}
        readOnly={readOnly}
        onChange={(event) => change(event.target.value)}
      />
    );
  }

  if (def.control === 'phone') {
    return (
      <PhoneField
        {...common}
        value={value}
        onChange={change}
        readOnly={readOnly}
        onBlur={def.onBlur ? () => def.onBlur?.(api) : undefined}
      />
    );
  }

  if (def.control === 'file') {
    return (
      <TextField
        {...common}
        type="file"
        multiple
        disabled={readOnly}
        onChange={(event) =>
          change(Array.from(event.target.files ?? []).map((file) => file.name).join(', '))
        }
      />
    );
  }

  return (
    <TextField
      {...common}
      // Plain text inputs carried no type attribute before the migration; keep it that way.
      type={def.control === 'text' ? undefined : def.control}
      value={value}
      placeholder={def.placeholder}
      min={def.min}
      step={def.step}
      inputMode={def.inputMode}
      readOnly={readOnly}
      onChange={(event) => change(event.target.value)}
    />
  );
}
