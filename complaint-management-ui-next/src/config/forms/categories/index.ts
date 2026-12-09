import { coupon } from './coupon';
import { creditNote } from './creditNote';
import { enquiry } from './enquiry';
import { fmeg } from './fmeg';
import { gem } from './gem';
import { marcomm } from './marcomm';
import { mvcc } from './mvcc';
import { other } from './other';
import { verticals } from './verticals';
import type { CategoryDef } from './shared';

export type { CategoryDef };
export { isCreditNote, isFmegOrVerticals, isMarcomm, isOtherQuery, isRepair, isVerticals } from './shared';

/** Registry order is the order of the category buttons. */
export const categories: Array<CategoryDef> = [
  fmeg,
  mvcc,
  gem,
  enquiry,
  coupon,
  marcomm,
  other,
  verticals,
  creditNote,
];

/** The default "Redirect to" for each category. */
export const categoryRouting: Record<string, string> = Object.fromEntries(
  categories.map((category) => [category.name, category.routesTo]),
);

/** Every distinct route a category can default to. */
export const redirectOptions = Array.from(new Set(Object.values(categoryRouting)));

/** Cards for one category; an unknown (or empty) category has none. */
export const sectionsForCategory = (name: string) =>
  categories.find((category) => category.name === name)?.sections ?? [];
