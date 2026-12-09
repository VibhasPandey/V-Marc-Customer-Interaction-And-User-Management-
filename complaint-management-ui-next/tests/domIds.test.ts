import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer, type ViteDevServer } from 'vite';
import type { RequestFormData } from '../src/lib/requestForm.ts';

/**
 * Plan 2.2: render the complaint cards for every category/request-path combination and
 * assert the markup contains no duplicate DOM id.
 *
 * Rendering is done with react-dom/server through Vite's SSR module loader (already a dev
 * dependency) because node's type stripping cannot execute the components' .tsx or the
 * '@/...' path alias. No DOM, jsdom or testing library is needed.
 */

type Component = React.ComponentType<Record<string, unknown>>;

const REQUEST_PATHS = ['', 'Repair/Replacement', 'Other Query'];
const isRepairPath = (category: string, requestSubType: string) =>
  ['FMEG', 'Verticals'].includes(category) && requestSubType === 'Repair/Replacement';

type CaseOverrides = Partial<RequestFormData>;

type Case = { label: string; overrides: CaseOverrides };

type Lib = { initialForm: RequestFormData };
type Registry = { categoryRouting: Record<string, string> };
type Locations = { OTHER_CITY: string; states: string[]; getDistricts: (state: string) => string[] };

function buildCases(registry: Registry, locations: Locations): Case[] {
  const cases: Case[] = [];
  const state = locations.states[0];
  const district = locations.getDistricts(state)[0];

  for (const category of ['', ...Object.keys(registry.categoryRouting)]) {
    for (const requestSubType of REQUEST_PATHS) {
      const repairs = isRepairPath(category, requestSubType);
      // warrantyStatus/invoiceNo and partnerResponse/replacementSerial only exist on the
      // FMEG/Verticals repair path; vary them there and otherwise render one shape.
      const warrantyValues = repairs ? ['Unknown', 'Known'] : [''];
      const partnerValues = repairs ? ['Replaced', 'Awaiting'] : [''];
      for (const warrantyStatus of warrantyValues) {
        for (const partnerResponse of partnerValues) {
          for (const ticketStatus of ['Open', 'Pending At']) {
            for (const city of ['', locations.OTHER_CITY]) {
              for (const callerType of ['', 'Customer', 'Other']) {
                cases.push({
                  label: JSON.stringify({ category, requestSubType, warrantyStatus, partnerResponse, ticketStatus, city, callerType }),
                  overrides: {
                    category,
                    requestSubType,
                    warrantyStatus,
                    partnerResponse,
                    ticketStatus,
                    callerType,
                    ...(city ? { state, district, city, cityOther: 'Test town' } : {}),
                  },
                });
              }
            }
          }
        }
      }
    }
  }
  return cases;
}

function duplicateIds(html: string): string[] {
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (match) => match[1]);
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  return Array.from(duplicates);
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

test('complaint cards render no duplicate DOM ids for any category and request path', () => {
  const cases = buildCases(registry, locations);
  assert.ok(cases.length > 100, 'expected a broad case matrix');

  const noop = () => {};
  const failures: { label: string; duplicates: string[] }[] = [];

  for (const { label, overrides } of cases) {
    const form: RequestFormData = { ...lib.initialForm, ...overrides };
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

    assert.match(html, /\sid="contactNumber"/, `cards did not render for ${label}`);
    const duplicates = duplicateIds(html);
    if (duplicates.length > 0) failures.push({ label, duplicates });
  }

  assert.deepEqual(failures, [], `duplicate DOM ids found:\n${JSON.stringify(failures.slice(0, 5), null, 2)}`);
});
