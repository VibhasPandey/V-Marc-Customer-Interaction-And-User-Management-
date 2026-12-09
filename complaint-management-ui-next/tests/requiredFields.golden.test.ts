import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, test } from 'node:test';
import { createServer, type ViteDevServer } from 'vite';
import { computeRequiredHashes, dimensions, type RequiredLib } from '../scripts/requiredGolden.ts';

type GoldenFixture = {
  formType: 'complaint';
  canonicalFormat: string;
  dimensions: typeof dimensions;
  caseCount: number;
  hashAlgorithm: 'sha256';
  hash: { all: string; byCategory: Record<string, string> };
};

const fixture: GoldenFixture = JSON.parse(
  readFileSync(new URL('./fixtures/required-fields.golden.json', import.meta.url), 'utf8'),
);

let server: ViteDevServer;
let lib: RequiredLib;

before(async () => {
  server = await createServer({ logLevel: 'error', server: { middlewareMode: true } });
  lib = (await server.ssrLoadModule('/src/lib/requestForm.ts')) as unknown as RequiredLib;
});

after(async () => {
  await server?.close();
});

test('required-field rules match the golden cross product', () => {
  assert.deepEqual(fixture.dimensions, dimensions, 'The golden input space changed; regenerate the fixture.');
  assert.equal(fixture.caseCount, 276480);

  const actual = computeRequiredHashes(lib);
  assert.equal(actual.caseCount, fixture.caseCount);

  const drifted = Object.keys(fixture.hash.byCategory).filter(
    (category) => actual.hash.byCategory[category] !== fixture.hash.byCategory[category],
  );
  assert.deepEqual(drifted, [], `Required-field sets changed for these categories: ${drifted.join(', ')}`);
  assert.equal(actual.hash.all, fixture.hash.all);
});
