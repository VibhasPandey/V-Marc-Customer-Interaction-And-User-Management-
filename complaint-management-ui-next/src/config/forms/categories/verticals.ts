import { ClipboardList, Wrench } from 'lucide-react';

import {
  repairFields,
  requestPathExtras,
  splitRepairFields,
  verticalMaster,
  verticalsQueryFields,
  type CategoryDef,
} from './shared';

const [repairRequestFields, serviceFollowUpFields] = splitRepairFields(repairFields('Verticals'));

export const verticals: CategoryDef = {
  name: 'Verticals',
  routesTo: 'Vertical/State Head',
  sections: [
    {
      id: 'verticalsDetails',
      n: 3,
      accent: 'green',
      icon: ClipboardList,
      title: 'Request details',
      description: 'Choose the request path and provide the related information.',
      fields: [
        {
          id: 'vertical',
          label: 'Vertical',
          control: 'select',
          required: true,
          options: verticalMaster,
          placeholder: 'Select vertical',
        },
        ...repairRequestFields,
        ...verticalsQueryFields,
      ],
      extras: requestPathExtras,
    },
    {
      id: 'verticalsServiceFollowUp',
      n: 4,
      accent: 'slate',
      icon: Wrench,
      title: 'Service coordination & follow-up',
      description: 'Coordinate the service partner and track the resolution.',
      visible: (c) => c.form.requestSubType === 'Repair/Replacement',
      fields: serviceFollowUpFields,
    },
  ],
};
