import { callerLocationSections } from '@/config/forms/callerLocation';
import { useRequestFormContext } from '@/hooks/useRequestFormContext';
import SectionRenderer from './SectionRenderer';

export default function ComplaintCallerLocationCards() {
  const api = useRequestFormContext();
  return (
    <SectionRenderer
      section={callerLocationSections.callerDetails}
      api={api}
      className="col-span-full"
    />
  );
}
