import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { normalizeIndianNumber } from '@/lib/requestForm';
import { a11y, areaBase, controlBase, cx, selectBase } from '@/config/requestFormStyles';

type FieldProps = { id: string; label: string; required?: boolean; error?: string; className?: string; children: React.ReactNode };
function Field({ id, label, required, error, className, children }: FieldProps) {
  return <div className={cx('min-w-0', className)}>
    <Label htmlFor={id} className="mb-1.5 flex items-center gap-0.5 text-xs font-semibold leading-4 text-qm-text">
      {label}{required && <><span aria-hidden className="text-qm-error">*</span><span className="sr-only"> (required)</span></>}
    </Label>
    {children}
    {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-[11px] font-medium leading-4 text-qm-error">{error}</p>}
  </div>;
}

type WrapperProps = { id: string; label: string; required?: boolean; error?: string; wrapperClass?: string };
type TextFieldProps = Omit<React.ComponentProps<'input'>, 'id'> & WrapperProps & { onValueChange?: (value: string) => void };
export function TextField({ id, label, required, error, wrapperClass, className, onValueChange, ...input }: TextFieldProps) {
  const isDateInput = input.type === 'date' || input.type === 'datetime-local';
  return <Field id={id} label={label} required={required} error={error} className={wrapperClass}>
    <Input id={id} {...a11y(id, error, required)} className={cx(controlBase, className)} {...input} onChange={(event) => {
      input.onChange?.(event);
      onValueChange?.(event.target.value);
    }} onKeyDown={isDateInput ? (event) => {
      if (event.key !== 'Tab') event.preventDefault();
      input.onKeyDown?.(event);
    } : input.onKeyDown} onPaste={isDateInput ? (event) => {
      event.preventDefault();
      input.onPaste?.(event);
    } : input.onPaste} onBeforeInput={isDateInput ? (event) => {
      event.preventDefault();
      input.onBeforeInput?.(event);
    } : input.onBeforeInput} />
  </Field>;
}

type AreaFieldProps = Omit<React.ComponentProps<'textarea'>, 'id'> & WrapperProps & { onValueChange?: (value: string) => void };
export function AreaField({ id, label, required, error, wrapperClass, className, onValueChange, ...area }: AreaFieldProps) {
  return <Field id={id} label={label} required={required} error={error} className={wrapperClass}>
    <Textarea id={id} {...a11y(id, error, required)} className={cx(areaBase, className)} {...area} onChange={(event) => {
      area.onChange?.(event);
      onValueChange?.(event.target.value);
    }} />
  </Field>;
}

type SelectFieldProps = WrapperProps & { value: string; onChange: (value: string) => void; onValueChange?: (value: string) => void; options: string[]; placeholder: string; disabled?: boolean; children?: React.ReactNode };
export function SelectField({ id, label, value, onChange, onValueChange, options, placeholder, required, error, disabled, wrapperClass, children }: SelectFieldProps) {
  return <Field id={id} label={label} required={required} error={error} className={wrapperClass}>
    <Select value={value} onValueChange={(next) => {
      onChange(next);
      onValueChange?.(next);
    }} disabled={disabled}>
      <SelectTrigger id={id} {...a11y(id, error, required)} className={selectBase}><SelectValue placeholder={placeholder} /></SelectTrigger>
      <SelectContent>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
    </Select>
    {children}
  </Field>;
}

export function PhoneField({ id = 'contactNumber', label, value, onChange, onValueChange, onBlur, error = '', required = false, readOnly = false }: { id?: string; label: string; value: string; onChange: (v: string) => void; onValueChange?: (v: string) => void; onBlur?: () => void; error?: string; required?: boolean; readOnly?: boolean }) {
  return <Field id={id} label={label} required={required} error={error}>
    <div className="flex">
      <span className="inline-flex h-10 shrink-0 items-center rounded-l-lg border border-r-0 border-qm-input bg-qm-page px-3 text-sm font-medium text-qm-muted">+91</span>
      <Input id={id} type="tel" inputMode="numeric" autoComplete="tel-national" {...a11y(id, error, required)}
        className={cx(controlBase, 'rounded-l-none')} value={value} onChange={(e) => {
          const next = normalizeIndianNumber(e.target.value);
          onChange(next);
          onValueChange?.(next);
        }}
        onBlur={onBlur} placeholder="98765 43210" readOnly={readOnly} />
    </div>
  </Field>;
}
