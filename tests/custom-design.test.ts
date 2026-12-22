import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

const post = `---
title: Design fixture
description: A fixture for personal design
pubDate: 2020-01-01
slug: design-fixture
---
Fixture content.
`;

test('loads site/theme.css on every page after the engine styles', async (t) => {
  const fixture = await buildSite(t, post, undefined, {
    'site/theme.css': ':root { --color-primary: #123456; }\n',
  });
  for (const page of ['index.html', 'posts/index.html', 'posts/design-fixture/index.html']) {
    const html = await readFile(path.join(fixture, 'dist', page), 'utf8');
    const personal = html.indexOf('--color-primary:#123456');
    const engine = html.indexOf('--color-primary:#18181b');
    assert.ok(personal > -1, `Missing personal theme in ${page}`);
    assert.ok(engine > -1, `Missing engine theme in ${page}`);
    assert.ok(personal > engine, `Personal theme must follow the engine theme in ${page}`);
  }
});
