import { writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { canonicalFormat, computeRequiredHashes, dimensions, type RequiredLib } from './requiredGolden.ts';

/**
 * Regenerates tests/fixtures/required-fields.golden.json.
 *
 * Run from complaint-management-ui:
 *   node --experimental-strip-types scripts/generate-required-golden.ts
 *
 * The requestForm module is loaded through Vite's SSR loader because the required rules now
 * live in `src/config/forms`, which uses the `@/` alias that node cannot resolve.
 *
 * The 276,480-case cross product is not stored as cases: serialised as
 * `{ input, required }[]` it is ~157 MB (1.3 MB gzipped and ~694 MB RSS to load),
 * which is not reasonable to commit or parse in a test. The fixture keeps the exact
 * input space plus SHA-256 hashes of the canonical required-field sets instead; the
 * test rebuilds the same cases and compares the hashes.
 */
const server = await createServer({ logLevel: 'error', server: { middlewareMode: true } });
try {
  const lib = (await server.ssrLoadModule('/src/lib/requestForm.ts')) as unknown as RequiredLib;
  const { caseCount, hash } = computeRequiredHashes(lib);

  const fixture = {
    formType: 'complaint',
    generator: 'scripts/generate-required-golden.ts',
    canonicalFormat,
    dimensions,
    caseCount,
    hashAlgorithm: 'sha256',
    hash,
  };

  const outPath = process.argv[2] ?? 'tests/fixtures/required-fields.golden.json';
  writeFileSync(outPath, `${JSON.stringify(fixture, null, 2)}\n`);
  console.log(`wrote ${caseCount} cases (hashes only) to ${outPath}`);
} finally {
  await server.close();
}
