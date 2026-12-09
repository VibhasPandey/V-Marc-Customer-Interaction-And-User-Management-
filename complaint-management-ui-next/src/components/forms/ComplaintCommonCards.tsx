import { complaintSections } from '@/config/forms/complaint';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import SectionRenderer from './SectionRenderer';
import {
  CategoryPicker,
  NaturePicker,
} from './complaintCardSlots';

type ComplaintCommonCardsProps = {
  tip: string;
  scrollToDetails: () => void;
};

export default function ComplaintCommonCards({ tip, scrollToDetails }: ComplaintCommonCardsProps) {
  const api = useRequestFormContext();
  return (
    <>
      <SectionRenderer
        section={complaintSections.requestType}
        api={api}
        className="col-span-full request-type-card"
        slots={{
          naturePicker: <NaturePicker tip={tip} />,
          categoryPicker: <CategoryPicker scrollToDetails={scrollToDetails} />,
        }}
      />
    </>
  );
}
