import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLangFlag, getLanguageName, langToFlag } from '../src/lib/utils/lang.ts';

test('returns valid country flags and supports regional language tags', () => {
  for (const [lang, flag] of Object.entries(langToFlag)) {
    assert.match(flag, /^\p{Regional_Indicator}{2}$/u, `Invalid flag for ${lang}`);
  }
  assert.equal(getLangFlag('RU-ru'), '🇷🇺');
  assert.equal(getLangFlag('en-US'), '🇺🇸');
  assert.equal(getLangFlag(''), '🌐');
  assert.equal(getLangFlag('unknown'), '🌐');
});

test('names a language in that language and falls back to its tag', () => {
  assert.equal(getLanguageName('ru'), 'русский');
  assert.equal(getLanguageName('en-US'), 'American English');
  assert.equal(getLanguageName('not a tag'), 'not a tag');
});
