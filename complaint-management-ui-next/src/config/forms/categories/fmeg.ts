import { ClipboardList, Wrench } from 'lucide-react';

import { fmegQueryFields, repairFields, requestPathExtras, splitRepairFields, type CategoryDef } from './shared';

const [repairRequestFields, serviceFollowUpFields] = splitRepairFields(repairFields('FMEG'));

export const fmeg: CategoryDef = {
  name: 'FMEG',
  routesTo: 'FMEG Head',
  sections: [
    {
      id: 'fmegDetails',
      n: 3,
      accent: 'green',
      icon: ClipboardList,
      title: 'Request details',
      description: 'Provide the information related to this FMEG request.',
      fields: [...repairRequestFields, ...fmegQueryFields],
      extras: requestPathExtras,
    },
    {
      id: 'fmegServiceFollowUp',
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
