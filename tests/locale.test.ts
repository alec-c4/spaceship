import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

const post = `---
title: Тестовая статья
description: Проверка локализации
pubDate: 2020-01-01
slug: canonical-regression
lang: ru
---
## Содержание
Текст статьи.
`;

test('uses the post language for navigation and metadata on an English site', async (t) => {
  const fixture = await buildSite(t, post, 'en');
  const html = await readFile(
    path.join(fixture, 'dist/posts/canonical-regression/index.html'),
    'utf8'
  );
  assert.match(html, /<html lang="ru"/);
  assert.match(html, /aria-label="Поиск"/);
  assert.match(html, />\s*Статьи\s*</);
  assert.match(html, /1 янв\. 2020 г\./);
});

test('uses the post language for article controls', async (t) => {
  const fixture = await buildSite(t, post, 'en');
  const html = await readFile(
    path.join(fixture, 'dist/posts/canonical-regression/index.html'),
    'utf8'
  );
  for (const text of ['Поделиться статьёй', 'На этой странице', 'Главная', 'Скопировать ссылку']) {
    assert.ok(html.includes(text), `Missing translated article control: ${text}`);
  }
});

test('uses the post language for heading anchor labels', async (t) => {
  const fixture = await buildSite(t, post, 'en');
  const html = await readFile(
    path.join(fixture, 'dist/posts/canonical-regression/index.html'),
    'utf8'
  );
  assert.ok(html.includes('aria-label="Ссылка на раздел"'));
});

test('inherits SITE.lang when a post has no explicit language', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Статья
description: Описание
pubDate: 2020-01-01
slug: canonical-regression
---
Текст.
`,
    'ru'
  );
  const html = await readFile(
    path.join(fixture, 'dist/posts/canonical-regression/index.html'),
    'utf8'
  );
  assert.match(html, /<html lang="ru"/);
});
