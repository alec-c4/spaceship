import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

test('names languages instead of announcing country flags', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Language fixture
description: A post with a translation.
pubDate: 2020-01-01
slug: language-fixture
lang: en
translatedPosts:
  ru: language-fixture-ru
---
Text.
`,
    undefined,
    { 'site/components/PostCard.astro': null }
  );
  const post = await readFile(path.join(fixture, 'dist/posts/language-fixture/index.html'), 'utf8');
  const archive = await readFile(path.join(fixture, 'dist/posts/index.html'), 'utf8');

  for (const html of [post, archive]) {
    for (const [, span] of html.matchAll(
      /(<span[^>]*>\s*\p{Regional_Indicator}{2}\s*<\/span>)/gu
    )) {
      assert.match(span, /aria-hidden="true"/, span);
    }
  }
  assert.match(
    post,
    /<a href="\/posts\/language-fixture-ru"[^>]*hreflang="ru"[^>]*aria-label="русский"/
  );
});
