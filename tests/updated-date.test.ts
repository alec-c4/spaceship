import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

const post = (fields: string) => `---
title: Updated fixture
description: A post that changed after it was published.
${fields}
---
Text.
`;

test('stops the build when a post was updated before it was published', async (t) => {
  await assert.rejects(
    buildSite(t, post('pubDate: 2021-05-05\nupdatedDate: 2021-05-04')),
    (error: Error & { stderr?: string }) => {
      const output = `${error.message}\n${error.stderr ?? ''}`;
      assert.match(output, /updatedDate/);
      assert.match(output, /canonical-regression/);
      return true;
    }
  );
});

const updatedFixture = {
  post: `---
title: Updated fixture
description: An old post that changed recently.
pubDate: 2019-01-01
updatedDate: 2026-12-24
slug: updated-fixture
tags: ['updated-fixture']
---
Text.
`,
  files: {
    'site/content/posts/newer-fixture.md': `---
title: Newer fixture
description: A post published later that never changed.
pubDate: 2020-01-01
slug: newer-fixture
tags: ['updated-fixture']
---
Text.
`,
  },
};

const before = (html: string, first: string, second: string) => {
  const a = html.indexOf(`href="/posts/${first}"`);
  const b = html.indexOf(`href="/posts/${second}"`);
  assert.ok(a !== -1 && b !== -1, `Both ${first} and ${second} are listed`);
  return a < b;
};

test('lists recently updated posts first among the latest posts and on tag pages', async (t) => {
  const fixture = await buildSite(t, updatedFixture.post, undefined, updatedFixture.files);
  const home = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  assert.ok(home.includes('href="/posts/updated-fixture"'), 'Home lists the updated post');
  const tag = await readFile(
    path.join(fixture, 'dist/posts/tag/updated-fixture/index.html'),
    'utf8'
  );
  assert.ok(
    before(tag, 'updated-fixture', 'newer-fixture'),
    'Tag page lists the updated post first'
  );
  const blog = await readFile(path.join(fixture, 'dist/posts/index.html'), 'utf8');
  assert.ok(
    before(blog, 'newer-fixture', 'updated-fixture'),
    'Blog page keeps the publication order'
  );
});

test('shows when a post was updated on its page and in its card', async (t) => {
  const fixture = await buildSite(t, updatedFixture.post, undefined, updatedFixture.files);
  const updated = /Updated\s*(<!--[^>]*-->\s*)*<time datetime="2026-12-24T00:00:00\.000Z"/;
  const page = await readFile(path.join(fixture, 'dist/posts/updated-fixture/index.html'), 'utf8');
  assert.match(page, updated);
  const tag = await readFile(
    path.join(fixture, 'dist/posts/tag/updated-fixture/index.html'),
    'utf8'
  );
  assert.match(tag, updated);
  const unchanged = await readFile(
    path.join(fixture, 'dist/posts/newer-fixture/index.html'),
    'utf8'
  );
  assert.doesNotMatch(unchanged, /Updated\s*<time/);
});

test('tells search engines in the sitemap when each post last changed', async (t) => {
  const fixture = await buildSite(t, updatedFixture.post, undefined, updatedFixture.files);
  const sitemap = await readFile(path.join(fixture, 'dist/sitemap-0.xml'), 'utf8');
  const lastmod = (slug: string) =>
    sitemap.match(new RegExp(`/posts/${slug}/</loc><lastmod>([^<]+)</lastmod>`))?.[1];
  assert.equal(lastmod('updated-fixture'), '2026-12-24T00:00:00.000Z');
  assert.equal(lastmod('newer-fixture'), '2020-01-01T00:00:00.000Z');
  assert.match(sitemap, /\/about\/<\/loc><\/url>/);
});
