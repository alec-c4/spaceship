import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';
import { SITE } from '../site/config.ts';

const text = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&copy;|&#169;/g, '©')
    .replace(/\s+/g, ' ');

test('separates the year from the author in the footer and names a project when sharing it', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Text fixture
description: A post among the site content.
pubDate: 2020-01-01
slug: text-fixture
---
Text.
`,
    undefined,
    {
      'site/content/projects/text-fixture.md': `---
title: Text fixture project
description: A project page.
order: 99
---
Body.
`,
    }
  );
  const home = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  const footer = text(home.slice(home.lastIndexOf('<footer')));
  assert.ok(
    footer.includes(`© ${new Date().getFullYear()} ${SITE.author}`.replace(/\s+/g, ' ')),
    `Footer reads: ${footer.slice(0, 80)}`
  );

  const project = await readFile(
    path.join(fixture, 'dist/projects/text-fixture/index.html'),
    'utf8'
  );
  assert.ok(text(project).includes('Share this project'), 'Project page asks to share a project');
  assert.ok(!text(project).includes('Share this post'), 'Project page asks to share a post');
  const post = await readFile(path.join(fixture, 'dist/posts/text-fixture/index.html'), 'utf8');
  assert.ok(text(post).includes('Share this post'), 'Post page asks to share the post');
});
