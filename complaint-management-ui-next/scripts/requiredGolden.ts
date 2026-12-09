import { createHash, type Hash } from 'node:crypto';
import { OTHER_CITY } from '../src/lib/constants.ts';

/**
 * Shared by scripts/generate-required-golden.ts and tests/requiredFields.golden.test.ts.
 *
 * The requestForm module is passed in instead of imported: since step 24 it derives the
 * required set from `src/config/forms`, which uses the `@/` alias, so it has to be loaded
 * through Vite's SSR loader rather than node's type stripping.
 *
 * Plan 2.1 originally crossed `formType` (service/complaint) too; the service form was
 * removed in step 11, so every case is 'complaint'.
 */
export type RequiredLib = {
  initialForm: Record<string, string>;
  getRequiredFields: (formType: 'complaint', form: Record<string, string>) => string[];
};

export const dimensions = {
  category: ['', 'FMEG', 'Verticals', 'Enquiry', 'Coupon', 'Marcomm', 'Credit Note', 'Other'],
  requestSubType: ['', 'Repair/Replacement', 'Other Query'],
  warrantyStatus: ['Unknown', 'Known'],
  partnerResponse: ['Awaiting', 'Replaced'],
  callerType: ['', 'Customer', 'Other', 'Dealer/Retailer', 'Distributor', 'Project buyer/Consultant'],
  ticketStatus: ['Open', 'Pending At'],
  cnIssue: ['', 'Delayed', 'Amount wrong', 'Not showing in account', 'Other'],
  couponIssueType: ['', 'Non-functioning', 'Code already used', 'Pending KYC'],
  queryType: ['', 'Order status', 'Dispatch or delivery delay', 'Other'],
  city: ['', 'Lucknow', OTHER_CITY],
} as const;

type Dimension = keyof typeof dimensions;
type CaseInput = Record<Dimension, string>;
const keys = Object.keys(dimensions) as Dimension[];

export const canonicalFormat =
  "for each case in dimension-key order: sorted unique getRequiredFields('complaint', form) joined with '|', plus '\\n'";

export function canonicalRequired(lib: RequiredLib, input: Partial<CaseInput>): string {
  const form = { ...lib.initialForm, ...input };
  return Array.from(new Set(lib.getRequiredFields('complaint', form))).sort().join('|');
}

export function computeRequiredHashes(lib: RequiredLib) {
  const total = createHash('sha256');
  const categoryHashes: Record<string, Hash> = {};
  for (const category of dimensions.category) categoryHashes[category] = createHash('sha256');
  let caseCount = 0;

  const input = {} as CaseInput;
  const walk = (index: number) => {
    if (index === keys.length) {
      const line = `${canonicalRequired(lib, input)}\n`;
      total.update(line);
      categoryHashes[input.category].update(line);
      caseCount += 1;
      return;
    }
    const key = keys[index];
    for (const value of dimensions[key]) {
      (input as Record<string, string>)[key] = value;
      walk(index + 1);
    }
  };
  walk(0);

  const byCategory: Record<string, string> = {};
  for (const category of dimensions.category) {
    byCategory[category] = categoryHashes[category].digest('hex');
  }
  return { caseCount, hash: { all: total.digest('hex'), byCategory } };
}
