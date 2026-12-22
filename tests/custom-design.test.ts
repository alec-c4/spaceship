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
tags: [design-fixture]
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

test('uses personal header, footer and post card components on every page', async (t) => {
  const fixture = await buildSite(t, post, undefined, {
    'site/components/Header.astro': `---
const { lang } = Astro.props;
---
<header data-personal-header data-lang={lang}>Personal header</header>
`,
    'site/components/Footer.astro': `<footer data-personal-footer>Personal footer</footer>\n`,
    'site/components/PostCard.astro': `---
const { post, slug, readTime } = Astro.props;
---
<article data-personal-card data-slug={slug} data-read-time={readTime}>{post.data.title}</article>
`,
  });
  for (const page of ['index.html', 'posts/index.html', 'posts/tag/design-fixture/index.html']) {
    const html = await readFile(path.join(fixture, 'dist', page), 'utf8');
    assert.ok(html.includes('data-personal-header data-lang="en-US"'), `Header in ${page}`);
    assert.ok(html.includes('data-personal-footer'), `Footer in ${page}`);
    assert.ok(!html.includes('sticky top-0'), `Engine header left in ${page}`);
  }
  for (const page of ['index.html', 'posts/index.html', 'posts/tag/design-fixture/index.html']) {
    const html = await readFile(path.join(fixture, 'dist', page), 'utf8');
    assert.ok(html.includes('data-personal-card'), `Personal post card in ${page}`);
    assert.ok(!html.includes('class="group relative -mx-4'), `Engine post card left in ${page}`);
  }
  for (const page of ['posts/index.html', 'posts/tag/design-fixture/index.html']) {
    const html = await readFile(path.join(fixture, 'dist', page), 'utf8');
    assert.ok(
      html.includes('data-slug="design-fixture" data-read-time="1 min read">Design fixture<'),
      `Post card props in ${page}`
    );
  }
});
