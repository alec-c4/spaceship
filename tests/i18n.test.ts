import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getLocale, getMessages } from '../src/lib/i18n.ts';

test('uses Russian UI messages for regional Russian language tags', () => {
  assert.equal(getMessages('ru-RU').search, 'Поиск');
});

test('falls back to English for unsupported, empty and invalid language tags', () => {
  for (const lang of ['fr', '', 'not_a_locale']) {
    assert.equal(getMessages(lang).search, 'Search');
  }
  assert.equal(getLocale('not_a_locale'), 'en-US');
});

test('retains complete translated messages with interpolation and plural forms', () => {
  const en = getMessages('en');
  const ru = getMessages('ru');
  assert.deepEqual(Object.keys(ru), Object.keys(en));
  assert.equal(ru.noResults('Astro'), 'По запросу «Astro» ничего не найдено');
  assert.equal(ru.readTime(1, 'ru'), '1 минута чтения');
  assert.equal(ru.readTime(2, 'ru'), '2 минуты чтения');
  assert.equal(ru.readTime(5, 'ru'), '5 минут чтения');
  assert.equal(ru.readTime(21, 'ru'), '21 минута чтения');
});
