import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

test('uses a post canonicalURL in the rendered canonical link and Open Graph URL', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Canonical regression
description: A fixture for canonical links
pubDate: 2020-01-01
slug: canonical-regression
canonicalURL: https://example.com/original-post/
---
Fixture content.
`
  );
  const html = await readFile(
    path.join(fixture, 'dist/posts/canonical-regression/index.html'),
    'utf8'
  );
  assert.match(html, /rel="canonical" href="https:\/\/example.com\/original-post\/"/);
  assert.match(html, /property="og:url" content="https:\/\/example.com\/original-post\/"/);
  const index = await readFile(path.join(fixture, 'dist/posts/index.html'), 'utf8');
  assert.match(index, /rel="canonical" href="https?:\/\/[^"]+\/posts\/?"/);
});
