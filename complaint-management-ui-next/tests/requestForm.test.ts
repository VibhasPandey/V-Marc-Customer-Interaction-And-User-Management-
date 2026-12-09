import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createServer, type ViteDevServer } from 'vite';

/**
 * The requestForm module derives its required set from `src/config/forms` (step 24), and those
 * modules use the `@/` alias, so this test loads the module through Vite's SSR loader instead
 * of node's type stripping. Same pattern as tests/domIds.test.ts.
 */
type Lib = {
  initialForm: Record<string, string>;
  getRequiredFields: (formType: 'complaint', form: Record<string, string>) => string[];
  getMissingFields: (formType: 'complaint', form: Record<string, string>) => Record<string, boolean | undefined>;
  getPhoneError: (value: string) => string;
  normalizeIndianNumber: (value: string) => string;
};

let server: ViteDevServer;
let lib: Lib;

before(async () => {
  server = await createServer({ logLevel: 'error', server: { middlewareMode: true } });
  lib = (await server.ssrLoadModule('/src/lib/requestForm.ts')) as unknown as Lib;
});

after(async () => {
  await server?.close();
});

test('complaint form adds conditional caller and city requirements', () => {
  const form = { ...lib.initialForm, city: 'Other', callerType: 'Other' };
  const required = lib.getRequiredFields('complaint', form);
  const missing = lib.getMissingFields('complaint', form);

  assert.ok(required.includes('cityOther'));
  assert.ok(required.includes('callerTypeOther'));
  assert.equal(missing.cityOther, true);
  assert.equal(missing.callerTypeOther, true);
});

test('Indian phone normalization accepts common pasted prefixes', () => {
  assert.equal(lib.normalizeIndianNumber('+91 98765 43210'), '9876543210');
  assert.equal(lib.normalizeIndianNumber('098765 43210'), '9876543210');
  assert.equal(lib.getPhoneError('9876543210'), '');
  assert.equal(lib.getPhoneError('123'), 'Enter a 10-digit number');
});
