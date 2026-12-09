import { UserRound } from 'lucide-react';

import { OTHER_CITY, callerTypes } from '@/lib/constants';
import { getCities, getDistricts, states } from '@/config/indiaLocations';
import { isCreditNote, isFmegOrVerticals, isMarcomm, isRepair } from './categories/shared';
import { digitsOnly, type SectionDef } from './types';

const isBusinessCaller = (callerType: string) =>
  ['Dealer/Retailer', 'Distributor', 'Project buyer/Consultant'].includes(callerType);

/** Complaint card 1: caller, location, and contact preferences. */
export const callerLocationSections = {
  callerDetails: {
    id: 'callerDetails',
    n: 1,
    accent: 'blue',
    icon: UserRound,
    title: 'Caller details',
    description: 'Capture the caller, request location, and contact preferences.',
    fields: [
      {
        id: 'channel',
        label: 'Channel of contact',
        control: 'select',
        options: ['Toll-free call', 'WhatsApp', 'Email', 'Walk-in', 'Other'],
        placeholder: 'Select channel',
        required: true,
        span: 'all',
      },
      {
        id: 'contactNumber',
        label: 'Caller number',
        control: 'phone',
        // Required by the phone validator, which also produces this field's message.
        required: true,
        error: (api) => api.phoneMessage ?? '',
        onBlur: (api) => api.setPhoneTouched?.(true),
        sideEffects: (value, c) =>
          !c.form.registeredMobile || c.form.registeredMobile === c.form.contactNumber
            ? { registeredMobile: value.replace(/\D/g, '').slice(0, 10) }
            : {},
      },
      {
        id: 'callerName',
        label: 'Caller name',
        control: 'text',
        required: true,
        placeholder: 'John Doe',
      },
      {
        id: 'address',
        label: 'Exact address',
        control: 'textarea',
        span: 'all',
        required: (c) => isMarcomm(c) || (isFmegOrVerticals(c) && isRepair(c)),
        placeholder: 'Address with landmark (if needed)',
      },
      {
        id: 'pincode',
        label: 'Pincode',
        control: 'text',
        inputMode: 'numeric',
        sanitize: digitsOnly(6),
        required: (c) => isFmegOrVerticals(c) && isRepair(c),
        placeholder: '6-digit pincode',
      },
      {
        id: 'state',
        label: 'State',
        control: 'select',
        required: true,
        options: states,
        placeholder: 'Select state',
        sideEffects: () => ({ district: '', city: '', cityOther: '' }),
      },
      {
        id: 'city',
        label: 'City',
        control: 'select',
        required: true,
        options: (c) => getCities(c.form.state),
        placeholder: 'Select city',
        readOnly: (c) => !c.form.state,
        sideEffects: () => ({ district: '', cityOther: '' }),
      },
      {
        id: 'district',
        label: 'District',
        control: 'select',
        required: true,
        options: (c) => getDistricts(c.form.state, c.form.city),
        placeholder: 'Select district',
        readOnly: (c) => !c.form.city,
      },
      {
        id: 'callerType',
        label: 'Caller type',
        control: 'select',
        required: true,
        options: callerTypes,
        placeholder: 'Select caller type',
      },
      {
        id: 'firmName',
        label: (c) => (c.form.category === 'Marcomm' ? 'Dealer or shop name' : 'Business name'),
        control: 'text',
        required: (c) => isBusinessCaller(c.form.callerType) || isMarcomm(c),
      },
      {
        id: 'partyCode',
        label: 'Customer or dealer code',
        control: 'text',
        required: isCreditNote,
      },
      { id: 'emailId', label: 'Email', control: 'email', placeholder: 'customer@example.com' },
      {
        id: 'preferredContact',
        label: 'Preferred contact',
        control: 'select',
        options: ['Phone', 'WhatsApp', 'Email', 'SMS'],
        placeholder: 'Select contact method',
      },
      {
        id: 'language',
        label: 'Preferred language',
        control: 'select',
        options: ['Hindi', 'English', 'Other'],
        placeholder: 'Select language (optional)',
      },
      {
        id: 'notifyConsent',
        label: 'OK to send updates by WhatsApp or SMS',
        control: 'select',
        required: true,
        options: ['Yes', 'No'],
        placeholder: 'Select Yes or No',
      },
      {
        id: 'cityOther',
        label: 'City name',
        control: 'text',
        required: true,
        placeholder: 'Type the city or town',
        visible: (c) => c.form.city === OTHER_CITY,
      },
      { id: 'altContactNumber', label: 'Alternate number (optional)', control: 'phone' },
      {
        id: 'callerTypeOther',
        label: 'Specify caller type',
        control: 'text',
        required: true,
        placeholder: 'Describe caller type',
        visible: (c) => c.form.callerType === 'Other',
      },
    ],
    extras: [{ slot: 'contactHistory', before: 'altContactNumber' }],
  },
} satisfies Record<string, SectionDef>;
