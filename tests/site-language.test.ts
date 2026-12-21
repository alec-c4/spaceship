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

test('uses SITE.lang for archives and tag summaries', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Статья
description: Описание
pubDate: 2020-01-01
lang: ru
tags: [locale-regression-topic]
---
Текст.
`,
    'ru'
  );
  const archive = await readFile(path.join(fixture, 'dist/posts/index.html'), 'utf8');
  assert.ok(archive.includes('Популярные темы'));
  const tag = await readFile(
    path.join(fixture, 'dist/posts/tag/locale-regression-topic/index.html'),
    'utf8'
  );
  assert.ok(tag.includes('По тегу «locale-regression-topic»: 1 статья.'));
});

test('uses SITE.lang for supporting pages', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Статья
description: Описание
pubDate: 2020-01-01
---
Текст.
`,
    'ru'
  );
  const checks = [
    ['404.html', 'Страница не найдена'],
    ['projects/index.html', 'Подробнее'],
    ['appearances/index.html', 'Доклады и публикации'],
    ['about/index.html', 'Об авторе'],
  ];
  for (const [file, text] of checks) {
    const html = await readFile(path.join(fixture, 'dist', file), 'utf8');
    assert.ok(html.includes(text), `Missing translation in ${file}: ${text}`);
  }
});

test('uses SITE.lang for RSS language metadata', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Статья
description: Описание
pubDate: 2020-01-01
---
Текст.
`,
    'ru'
  );
  const rss = await readFile(path.join(fixture, 'dist/rss.xml'), 'utf8');
  assert.ok(rss.includes('<language>ru</language>'));
});
