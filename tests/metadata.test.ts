import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatDate } from '../src/lib/utils/date.ts';
import { getReadTime } from '../src/lib/utils/readTime.ts';

test('formats post metadata in the supplied locale', () => {
  const date = new Date('2024-02-22T00:00:00Z');
  assert.equal(formatDate(date, 'ru'), '22 февр. 2024 г.');
  assert.equal(getReadTime('word '.repeat(201), 'ru'), '2 минуты чтения');
  assert.equal(getReadTime('', 'ru'), '0 минут чтения');
  assert.equal(getReadTime('  \n  ', 'en'), '0 min read');
  assert.equal(getReadTime('word '.repeat(200), 'en'), '1 min read');
});
