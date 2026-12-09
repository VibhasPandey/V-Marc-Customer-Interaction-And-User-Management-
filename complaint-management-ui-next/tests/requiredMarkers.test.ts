import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer, type ViteDevServer } from 'vite';
import type { RequestFormData } from '../src/lib/requestForm.ts';

/**
 * Plan 4.7: the required markers the cards render must equal the derived required set.
 *
 * The `required` prop reaches the DOM as `aria-required="true"` (and drives the star), so
 * reading that attribute is enough. Two assertions per case:
 *   - no control is marked required unless the derived set contains its id;
 *   - every derived id that is rendered as a control is marked required.
 * Ids with no control (the category and request-path pickers, `category`/`requestSubType`)
 * are simply not compared, which is why the second assertion is one-directional.
 *
 * Rendering uses react-dom/server through Vite's SSR loader, the same pattern as
 * tests/domIds.test.ts, because node cannot execute the `.tsx` cards or the `@/` alias.
 */

type Component = React.ComponentType<Record<string, unknown>>;
type Lib = {
  initialForm: RequestFormData;
  getRequiredFields: (formType: 'complaint', form: RequestFormData) => Array<keyof RequestFormData>;
};
type Registry = { categoryRouting: Record<string, string> };
type Locations = { OTHER_CITY: string; states: string[]; getDistricts: (state: string) => string[] };

/** Global crossings: caller type covers the business-name rule, city the "Other" city rule. */
const CALLER_TYPES = ['', 'Other', 'Dealer/Retailer'];
const CITIES = ['', 'OTHER_CITY'];
const TICKET_STATUSES = ['Open', 'Pending At'];

const isFmegOrVerticals = (category: string) => ['FMEG', 'Verticals'].includes(category);

/** Category-specific values, limited to the fields that change a `required` predicate. */
function categoryOverrides(category: string): Array<Partial<RequestFormData>> {
  if (isFmegOrVerticals(category)) {
    return ['', 'Repair/Replacement', 'Other Query'].flatMap((requestSubType) =>
      ['Unknown', 'Known'].flatMap((warrantyStatus) =>
        ['Awaiting', 'Replaced'].flatMap((partnerResponse) =>
          ['', 'Order status'].map((queryType) => ({ requestSubType, warrantyStatus, partnerResponse, queryType })),
        ),
      ),
    );
  }
  if (category === 'Coupon') {
    return ['', 'Non-functioning'].map((couponIssueType) => ({ couponIssueType }));
  }
  if (category === 'Credit Note') {
    return ['', 'Delayed'].map((cnIssue) => ({ cnIssue }));
  }
  return [{}];
}

type Case = { label: string; overrides: Partial<RequestFormData> };

function buildCases(registry: Registry, locations: Locations): Case[] {
  const cases: Case[] = [];
  const state = locations.states[0];
  const district = locations.getDistricts(state)[0];

  for (const category of ['', ...Object.keys(registry.categoryRouting)]) {
    for (const callerType of CALLER_TYPES) {
      for (const city of CITIES) {
        for (const ticketStatus of TICKET_STATUSES) {
          for (const categoryCase of categoryOverrides(category)) {
            const overrides: Partial<RequestFormData> = {
              category,
              callerType,
              ticketStatus,
              ...(city === 'OTHER_CITY'
                ? { state, district, city: locations.OTHER_CITY, cityOther: 'Test town' }
                : {}),
              ...categoryCase,
            };
            cases.push({ label: JSON.stringify(overrides), overrides });
          }
        }
      }
    }
  }
  return cases;
}

/** Ids of every rendered control, and the subset carrying the required marker. */
function readControls(html: string) {
  const ids: string[] = [];
  const required: string[] = [];
  for (const match of html.matchAll(/<(?:input|select|textarea|button)\b[^>]*>/g)) {
    const tag = match[0];
    const id = /\sid="([^"]+)"/.exec(tag)?.[1];
    if (!id) continue;
    ids.push(id);
    if (/\saria-required="true"/.test(tag)) required.push(id);
  }
  return { ids, requiredIds: new Set(required) };
}

let server: ViteDevServer;
let CallerCards: Component;
let CommonCards: Component;
let CategoryDetails: Component;
let FormProvider: Component;
let lib: Lib;
let registry: Registry;
let locations: Locations;

before(async () => {
  server = await createServer({ logLevel: 'error', server: { middlewareMode: true } });
  const load = async (path: string) =>
    (await server.ssrLoadModule(path)) as unknown as { default: Component };
  CallerCards = (await load('/src/components/forms/ComplaintCallerLocationCards.tsx')).default;
  CommonCards = (await load('/src/components/forms/ComplaintCommonCards.tsx')).default;
  CategoryDetails = (await load('/src/components/forms/ComplaintCategoryDetails.tsx')).default;
  FormProvider = (await load('/src/components/forms/FormContext.tsx')).default;
  lib = (await server.ssrLoadModule('/src/lib/requestForm.ts')) as unknown as Lib;
  registry = (await server.ssrLoadModule('/src/config/forms/categories/index.ts')) as unknown as Registry;
  locations = (await server.ssrLoadModule('/src/config/indiaLocations.ts')) as unknown as Locations;
});

after(async () => {
  await server?.close();
});

test('rendered required markers equal the derived required set', () => {
  const cases = buildCases(registry, locations);
  assert.ok(cases.length > 500, 'expected a broad case matrix');

  const noop = () => {};
  const failures: Record<string, unknown>[] = [];

  for (const { label, overrides } of cases) {
    const form: RequestFormData = { ...lib.initialForm, ...overrides };
    const derived = new Set(lib.getRequiredFields('complaint', form));
    const html = renderToStaticMarkup(
      React.createElement(
        FormProvider,
        {
          value: {
            form,
            formType: 'complaint',
            update: noop,
            errorFor: () => '',
            requests: [],
            phoneMessage: '',
            setPhoneTouched: noop,
          },
        },
        React.createElement(
          'div',
          null,
          React.createElement(CallerCards),
          React.createElement(CommonCards, {
            tip: 'tip',
            showErrors: false,
            hasErrors: false,
            scrollToDetails: noop,
          }),
          React.createElement(CategoryDetails, {
            detailsRef: { current: null },
            scrollTo: noop,
          }),
        ),
      ),
    );

    if (!/\sid="contactNumber"/.test(html)) {
      failures.push({ label, problem: 'cards did not render' });
      continue;
    }

    const { ids, requiredIds } = readControls(html);
    const rendered = new Set(ids);
    const unexpected = ids.filter((id) => requiredIds.has(id) && !derived.has(id as keyof RequestFormData));
    const unmarked = Array.from(derived).filter((id) => rendered.has(String(id)) && !requiredIds.has(String(id)));
    if (unexpected.length > 0 || unmarked.length > 0) {
      failures.push({ label, unexpected, unmarked });
    }
  }

  assert.deepEqual(failures.slice(0, 5), [], `required markers disagree with the derived set:\n${JSON.stringify(failures.slice(0, 5), null, 2)}`);
  assert.equal(failures.length, 0);
});
