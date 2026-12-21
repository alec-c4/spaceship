import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLangFlag, langToFlag } from '../src/lib/utils/lang.ts';

test('returns valid country flags and supports regional language tags', () => {
  for (const [lang, flag] of Object.entries(langToFlag)) {
    assert.match(flag, /^\p{Regional_Indicator}{2}$/u, `Invalid flag for ${lang}`);
  }
  assert.equal(getLangFlag('RU-ru'), '🇷🇺');
  assert.equal(getLangFlag('en-US'), '🇺🇸');
  assert.equal(getLangFlag(''), '🌐');
  assert.equal(getLangFlag('unknown'), '🌐');
});
