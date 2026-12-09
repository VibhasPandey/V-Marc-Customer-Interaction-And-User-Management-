import { useEffect, type RefObject } from 'react';

import { sectionsForCategory } from '@/config/forms/categories';
import { cx, reveal } from '@/config/requestFormStyles';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import SectionRenderer from './SectionRenderer';
import { RequestPathPicker } from './categoryDetailsSlots';
import GemQuantityField from './GemQuantityField';

type ComplaintCategoryDetailsProps = {
  detailsRef: RefObject<HTMLDivElement | null>;
  scrollTo: (getTarget: () => HTMLElement | null) => void;
};

export default function ComplaintCategoryDetails({ detailsRef, scrollTo }: ComplaintCategoryDetailsProps) {
  const api = useRequestFormContext();
  const { category } = api.form;
  const sections = sectionsForCategory(category);

  useEffect(() => {
    if (category === 'Coupon' && !api.form.registeredMobile && api.form.contactNumber) {
      api.update({ registeredMobile: api.form.contactNumber });
    }
    if (category === 'Coupon' && !api.form.programme) {
      api.update({ programme: 'Utsav' });
    }
  }, [api.form.contactNumber, api.form.programme, api.form.registeredMobile, api.update, category]);

  if (!category || !sections.length) return null;

  return (
    <div ref={detailsRef} className={cx('col-span-full scroll-mt-24 space-y-4', reveal)}>
      {sections.map((section) => (
        <SectionRenderer
          key={section.id}
          section={section}
          api={api}
          slots={{ requestPathPicker: <RequestPathPicker scrollTo={scrollTo} />, gemQuantity: <GemQuantityField /> }}
        />
      ))}
    </div>
  );
}
