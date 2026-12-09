import { complaintSections } from '@/config/forms/complaint';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import SectionRenderer from './SectionRenderer';
import { RequiredFieldsFooter } from './complaintCardSlots';

type ComplaintRoutingCardProps = {
  showErrors: boolean;
  hasErrors: boolean;
};

export default function ComplaintRoutingCard({ showErrors, hasErrors }: ComplaintRoutingCardProps) {
  const api = useRequestFormContext();
  return (
    <SectionRenderer
      section={complaintSections.routing}
      api={api}
      className="col-span-full"
      slots={{ requirementNotices: <RequiredFieldsFooter showErrors={showErrors} hasErrors={hasErrors} /> }}
    />
  );
}
