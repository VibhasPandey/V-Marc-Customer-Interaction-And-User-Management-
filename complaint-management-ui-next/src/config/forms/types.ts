import type { LucideIcon } from 'lucide-react';
import type { FormType, RequestFormData } from '@/lib/requestForm/model.ts';

/**
 * Everything a field or section predicate is allowed to look at. `formType` is absent for
 * forms that do not have one (the help desk form is not a `FormType`).
 */
export type Ctx<D = RequestFormData> = { form: D; formType?: FormType };

/** The state a section's fields read from and write to. */
export type FieldApi<D = RequestFormData> = {
  form: D;
  formType?: FormType;
  update: (patch: Partial<D>) => void;
  errorFor: (id: keyof D) => string;
  isRequired: (id: keyof D) => boolean;
  /** Phone validation message; only the complaint form context provides it. */
  phoneMessage?: string;
  setPhoneTouched?: (touched: boolean) => void;
  /** Locks all sections except the explicitly editable section in request edit mode. */
  readOnly?: boolean;
  /** Lets an explicitly editable section override a field's create-time read-only rule. */
  editableSection?: boolean;
};
/** A value, or a function that derives it from the current form state. */
export type Maybe<T, D = RequestFormData> = T | ((c: Ctx<D>) => T);

export type FieldControl =
  | 'text'
  | 'textarea'
  | 'select'
  | 'date'
  | 'datetime-local'
  | 'number'
  | 'tel'
  | 'email'
  | 'phone'
  | 'file';

export type FieldDef<D = RequestFormData> = {
  id: keyof D;
  label: Maybe<string, D>;
  control: FieldControl;
  options?: Maybe<string[], D>;
  /** Connects this select to a managed option list. */
  masterOptionKey?: string;
  /** Parent selection used for dependent master option lists. */
  masterOptionParent?: (c: Ctx<D>) => string;
  placeholder?: string;
  span?: 'all' | '2';
  min?: string;
  step?: string;
  inputMode?: 'numeric';
  /** Also used as `disabled` for selects. */
  readOnly?: Maybe<boolean, D>;
  /** Value shown when the stored value is empty (e.g. a computed default date). */
  defaultValue?: (c: Ctx<D>) => string;
  /** Renders the field as static text with this value instead of an input. */
  fixedValue?: Maybe<string, D>;
  /** Overrides where the field's error text comes from (the phone validator). */
  error?: (api: FieldApi<D>) => string;
  /** Extra blur handling for a field primitive that supports it (the phone field). */
  onBlur?: (api: FieldApi<D>) => void;
  /** Defaults to visible; hidden fields are also skipped by the derived required set. */
  visible?: (c: Ctx<D>) => boolean;
  /** Defaults to false. */
  required?: Maybe<boolean, D>;
  sanitize?: (raw: string) => string;
  sideEffects?: (value: string, c: Ctx<D>) => Partial<D>;
};

export type SectionAccent = 'blue' | 'green' | 'violet' | 'amber' | 'slate' | 'pink';

/** Bespoke pieces that stay real components, embedded into a section by name. */
export type SlotName = 'naturePicker' | 'categoryPicker' | 'requestPathPicker' | 'contactHistory' | 'requirementNotices' | 'gemQuantity';

export type SectionDef<D = RequestFormData> = {
  id: string;
  n: Maybe<number, D>;
  accent: SectionAccent;
  icon: LucideIcon;
  title: string;
  description: string;
  visible?: (c: Ctx<D>) => boolean;
  fields: Array<FieldDef<D>>;
  /**
   * Slots are rendered in list order. `before` names the field the slot must be
   * injected ahead of; without it the slot lands after the last field. `visible`
   * drops the entry; it is evaluated before `before`, so several placements of the
   * same slot can be declared and only the one that applies is kept.
   */
  extras?: Array<{
    slot: SlotName;
    before?: string;
    visible?: (c: Ctx<D>) => boolean;
    /** Ids the slot's own control makes required; slots are not `FieldDef`s. */
    required?: Array<keyof D>;
  }>;
};

export const resolve = <T, D = RequestFormData>(v: Maybe<T, D>, c: Ctx<D>): T =>
  typeof v === 'function' ? (v as (c: Ctx<D>) => T)(c) : v;

export const digitsOnly = (max: number) => (s: string) => s.replace(/\D/g, '').slice(0, max);
