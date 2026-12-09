import { Fragment, type ReactNode } from 'react';
import { FormCard } from '@/components/FormCard';
import { resolve, type FieldApi, type SectionDef, type SlotName } from '@/config/forms/types';
import FieldRenderer from './FieldRenderer';

type SectionRendererProps<D> = {
  section: SectionDef<D>;
  api: FieldApi<D>;
  className?: string;
  /** Bespoke slot nodes keyed by the name used in `section.extras`. */
  slots?: Partial<Record<SlotName, ReactNode>>;
};

/** Renders one config section as a FormCard, fields plus any registered slots. */
export default function SectionRenderer<D>({ section, api, className, slots = {} }: SectionRendererProps<D>) {
  const ctx = { form: api.form, formType: api.formType };
  const sectionApi = api.readOnly
    ? { ...api, readOnly: section.id !== 'routing', editableSection: section.id === 'routing' }
    : api;
  if (section.visible && !section.visible(ctx)) return null;

  const extras = (section.extras ?? []).filter((extra) => !extra.visible || extra.visible(ctx));
  const before = (fieldId: string) =>
    extras.filter((extra) => extra.before === fieldId).map((extra) => extra.slot);
  const trailing = extras.filter((extra) => !extra.before).map((extra) => extra.slot);

  return (
    <FormCard
      n={resolve(section.n, ctx)}
      accent={section.accent}
      icon={section.icon}
      title={section.title}
      description={section.description}
      className={className}
    >
      {section.fields.map((def, index) => (
        <Fragment key={`${String(def.id)}-${index}`}>
          {/* A slot lands before the first field with that id: a later, mutually exclusive
              field can repeat the id (repair vs. query block) without duplicating the slot. */}
          {section.fields.findIndex((field) => field.id === def.id) === index &&
            before(String(def.id)).map((slot, slotIndex) => (
              <Fragment key={`${slot}-${slotIndex}`}>{slots[slot]}</Fragment>
            ))}
          <FieldRenderer def={def} api={sectionApi} />
        </Fragment>
      ))}
      {trailing.map((slot, index) => (
        <Fragment key={`${slot}-${index}`}>{slots[slot]}</Fragment>
      ))}
    </FormCard>
  );
}
