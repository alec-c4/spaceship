import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadOgFonts } from '../src/lib/og-fonts.ts';

test('loads bold Latin and Cyrillic fonts without network access', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => {
    throw new Error('Network is unavailable');
  });
  const fonts = await loadOgFonts();
  assert.deepEqual(
    fonts.map((font) => font.name),
    ['Inter latin', 'Inter cyrillic']
  );
  for (const font of fonts) {
    assert.equal(font.weight, 700);
    assert.ok(font.data.byteLength > 1000);
  }
});
