import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

test('uses SITE.lang for homepage headings', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Статья
description: Описание
pubDate: 2020-01-01
lang: ru
---
Текст.
`,
    'ru'
  );
  const html = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  for (const text of ['Последние статьи', 'Все проекты', 'Доклады и выступления']) {
    assert.ok(html.includes(text), `Missing translated homepage text: ${text}`);
  }
});
