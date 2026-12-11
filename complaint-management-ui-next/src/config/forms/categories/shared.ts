import { verticalMaster } from '@/lib/constants.ts';
import { masterOptionSeeds } from '@/data/masterOptionSeeds';
import { addHoursLocal } from '@/lib/requestForm/helpers.ts';
import type { Ctx, FieldDef, SectionDef } from '../types';

/** One complaint category: the button label, its default route and its card sections. */
export type CategoryDef = { name: string; routesTo: string; sections: Array<SectionDef> };

/** Shared predicates for the category configs. */
export const isRepair = (c: Ctx) => c.form.requestSubType === 'Repair/Replacement';
export const isOtherQuery = (c: Ctx) => c.form.requestSubType === 'Other Query';
export const isVerticals = (c: Ctx) => c.form.category === 'Verticals';
export const isFmegOrVerticals = (c: Ctx) => c.form.category === 'FMEG' || c.form.category === 'Verticals';
export const isMarcomm = (c: Ctx) => c.form.category === 'Marcomm';
export const isCreditNote = (c: Ctx) => c.form.category === 'Credit Note';

export const productGroupOptions = masterOptionSeeds['product.productGroup']['*'];
/** Temporary model choices; replace these with the product master when it is available. */
export const repairModelsByProductGroup = masterOptionSeeds['product.model'];
export { verticalMaster };

const fmegComplaintCategories = masterOptionSeeds['complaint.fmeg.complaintCategory']['*'];

const verticalsComplaintCategories = [
  'Insulation damage',
  'Conductor problem (breakage, uneven strands)',
  'Colour mismatch',
  'Marking or print fault',
  'Short length',
  'Low insulation reading on site test',
  'Overheating',
  'Packaging or transit damage',
  'Other',
];

/** Verticals-only repair fields, shown between "Product" and "PNA 1". */
const verticalsRepairFields: Array<FieldDef> = [
  { id: 'cableSize', label: 'Size (sq mm)', control: 'text', required: true, placeholder: 'e.g. 2.5 sq mm', visible: isRepair },
  { id: 'coreCount', label: 'Number of cores', control: 'text', required: true, visible: isRepair },
  {
    id: 'voltageGrade',
    label: 'Voltage grade',
    control: 'select',
    options: ['Low voltage', 'Medium voltage', 'High voltage', 'Other'],
    placeholder: 'Select voltage grade (optional)',
    visible: isRepair,
  },
  { id: 'colour', label: 'Colour', control: 'text', placeholder: 'Optional', visible: isRepair },
  { id: 'batchNo', label: 'Batch, drum or coil number', control: 'text', required: true, visible: isRepair },
  { id: 'qtyAffected', label: 'Quantity affected (metres or coils)', control: 'number', min: '0', required: true, visible: isRepair },
  { id: 'invoiceDate', label: 'Invoice date', control: 'date', visible: isRepair },
  { id: 'siteName', label: 'Site or project name', control: 'text', visible: isRepair },
  {
    id: 'siteTestNote',
    label: 'Site test reading or observation',
    control: 'textarea',
    placeholder: 'Optional (for example, a megger reading)',
    visible: isRepair,
  },
  {
    id: 'availableForInspection',
    label: 'Product available for inspection',
    control: 'select',
    required: true,
    options: ['Yes', 'No'],
    placeholder: 'Select Yes or No',
    visible: isRepair,
  },
];

/** Fields shown on the repair/replacement path, in card order. */
export const repairFields = (category: 'FMEG' | 'Verticals'): Array<FieldDef> => [
  {
    id: 'productGroup',
    label: 'Product group',
    control: 'select',
    required: true,
    options: productGroupOptions,
    masterOptionKey: 'product.productGroup',
    placeholder: 'Select product group',
    visible: isRepair,
    sideEffects: () => ({ model: '' }),
  },
  ...(category === 'FMEG' ? [] : [{ id: 'jobNo', label: 'Job No.', control: 'text', required: true, visible: isRepair } satisfies FieldDef]),
  {
    id: 'serialNumber',
    label: category === 'FMEG' ? 'Serial No.' : 'Serial No. / IMEI',
    control: 'text',
    required: true,
    visible: isRepair,
  },
  {
    id: 'model',
    label: 'Model',
    control: 'select',
    required: true,
    options: (c) => repairModelsByProductGroup[c.form.productGroup] ?? [],
    masterOptionKey: 'product.model',
    masterOptionParent: (c) => c.form.productGroup,
    placeholder: 'Select product group first',
    readOnly: (c) => !c.form.productGroup,
    visible: isRepair,
  },
  ...(category === 'FMEG' ? [] : [{ id: 'product', label: 'Product', control: 'text', required: true, visible: isRepair } satisfies FieldDef]),
  ...(category === 'Verticals' ? verticalsRepairFields : []),
  ...(category === 'FMEG' ? [] : [{ id: 'pna1', label: 'PNA 1', control: 'text', required: true, visible: isRepair } satisfies FieldDef]),
  { id: 'purchaseDate', label: 'Purchase date', control: 'date', required: true, visible: isRepair },
  { id: 'warrantyStatus', label: 'Warranty status', control: 'text', readOnly: true, visible: isRepair },
  {
    id: 'invoiceNo',
    label: 'Proof of purchase',
    control: 'select',
    required: true,
    options: masterOptionSeeds['complaint.proofOfPurchase']['*'],
    masterOptionKey: 'complaint.proofOfPurchase',
    placeholder: 'Select proof of purchase',
    visible: (c) => isRepair(c) && c.form.warrantyStatus === 'Unknown',
  },
  { id: 'purchasedFrom', label: 'Purchased from', control: 'text', placeholder: 'Dealer or shop (optional)', visible: isRepair },
  { id: 'installationDate', label: 'Installation date', control: 'date', visible: isRepair },
  ...(category === 'FMEG' ? [] : [{ id: 'orderRef', label: 'Order ref', control: 'text', visible: isRepair } satisfies FieldDef]),
  {
    id: 'complaintCategory',
    label: category === 'Verticals' ? 'Defect type' : 'Complaint category',
    control: 'select',
    required: true,
    options: category === 'Verticals' ? verticalsComplaintCategories : fmegComplaintCategories,
    masterOptionKey: category === 'FMEG' ? 'complaint.fmeg.complaintCategory' : undefined,
    placeholder: 'Select category',
    visible: isRepair,
  },
  { id: 'defectReported', label: 'Defect reported', control: 'textarea', span: 'all', required: true, visible: isRepair },
  {
    id: 'serviceAction',
    label: 'Needed action',
    control: 'select',
    required: true,
    options: ['Repair', 'Replacement'],
    placeholder: 'Select needed action',
    visible: isRepair,
  },
  {
    id: 'preferredVisitSlot',
    label: 'Preferred visit time',
    control: 'select',
    options: ['Morning', 'Afternoon', 'Evening', 'Any'],
    placeholder: 'Select a time (optional)',
    visible: isRepair,
  },
  {
    id: 'servicePartner',
    label: 'Service partner',
    control: 'select',
    required: true,
    options: ['Partner A', 'Partner B'],
    placeholder: 'Select service partner',
    visible: isRepair,
  },
  { id: 'partnerRefNo', label: 'Partner portal ticket number', control: 'text', visible: isRepair },
  {
    id: 'sentToPartnerAt',
    label: 'Sent to partner on',
    control: 'datetime-local',
    required: true,
    visible: isRepair,
    sideEffects: (value) => ({ complaintFollowUpDate: addHoursLocal(value, 48) }),
  },
  {
    id: 'partnerResponse',
    label: 'Partner response',
    control: 'select',
    options: masterOptionSeeds['complaint.partnerResponse']['*'],
    masterOptionKey: 'complaint.partnerResponse',
    placeholder: 'Select response',
    visible: isRepair,
  },
  {
    id: 'replacementSerial',
    label: 'Replacement unit serial',
    control: 'text',
    required: true,
    visible: (c) => isRepair(c) && c.form.partnerResponse === 'Replaced',
  },
  { id: 'partnerVisitDate', label: 'Visit or resolution date', control: 'date', visible: isRepair },
  { id: 'vendorClaim', label: 'Vendor claim needed', control: 'select', options: ['Yes', 'No'], placeholder: 'Select (optional)', visible: isRepair },
  { id: 'remark', label: 'Remark', control: 'textarea', span: 'all', placeholder: 'Add an internal remark', visible: isRepair },
];

/** Divide repair fields after Needed action for the separate service follow-up card. */
export const splitRepairFields = (fields: Array<FieldDef>) => {
  const actionIndex = fields.findIndex((field) => field.id === 'serviceAction');
  return actionIndex < 0
    ? [fields, []]
    : [fields.slice(0, actionIndex + 1), fields.slice(actionIndex + 1)];
};

/** FMEG "Other Query" fields, shown instead of the repair block. */
export const fmegQueryFields: Array<FieldDef> = [
  {
    id: 'queryType',
    label: 'Query type',
    control: 'select',
    required: true,
    options: masterOptionSeeds['enquiry.fmeg.queryType']['*'],
    masterOptionKey: 'enquiry.fmeg.queryType',
    placeholder: 'Select query type',
    visible: isOtherQuery,
  },
  { id: 'productGroup', label: 'Product group (optional)', control: 'select', options: productGroupOptions, masterOptionKey: 'product.productGroup', placeholder: 'Select product group', visible: isOtherQuery },
  { id: 'model', label: 'Model (optional)', control: 'text', visible: isOtherQuery },
];

/** Verticals "Other Query" fields, shown instead of the repair block. */
export const verticalsQueryFields: Array<FieldDef> = [
  {
    id: 'queryType',
    label: 'Query type',
    control: 'select',
    required: true,
    options: ['Order status', 'Dispatch or delivery delay', 'Short supply or packing damage', 'Technical specification or test certificate', 'Product quality concern (not asking for replacement)', 'Rate or price', 'GEM or tender related', 'Other'],
    placeholder: 'Select query type',
    visible: isOtherQuery,
  },
  {
    id: 'orderRef',
    label: 'Order, PO or GEM number',
    control: 'text',
    required: (c) => ['Order status', 'Dispatch or delivery delay'].includes(c.form.queryType),
    placeholder: 'Required for order status or dispatch queries',
    visible: isOtherQuery,
  },
  { id: 'product', label: 'Product (optional)', control: 'text', visible: isOtherQuery },
  { id: 'cableSize', label: 'Size (optional)', control: 'text', placeholder: 'e.g. 2.5 sq mm', visible: isOtherQuery },
];

/**
 * The request-path picker sits before the first field of whichever block is shown. With no
 * path chosen yet both blocks are hidden, so it follows only the Verticals select.
 */
export const requestPathExtras: SectionDef['extras'] = [
  { slot: 'requestPathPicker', before: 'productGroup', visible: (c) => !isOtherQuery(c), required: ['requestSubType'] },
  { slot: 'requestPathPicker', before: 'queryType', visible: isOtherQuery, required: ['requestSubType'] },
];
