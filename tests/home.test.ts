import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite, type FixtureFiles } from './helpers/build-site.ts';

const project = path.resolve(import.meta.dirname, '..');
const post = `---
title: Home fixture
description: A post for the home page.
pubDate: 2020-01-01
---
Text.
`;

async function siteConfig(replace: (config: string) => string) {
  return replace(await readFile(path.join(project, 'site/config.ts'), 'utf8'));
}

async function buildHome(t: Parameters<typeof buildSite>[0], files: FixtureFiles) {
  // Engine behavior is checked against the engine design, not the site's own copies.
  const fixture = await buildSite(t, post, undefined, {
    'site/components/HomePage.astro': null,
    'site/layouts/Home.astro': null,
    ...files,
  });
  return readFile(path.join(fixture, 'dist/index.html'), 'utf8');
}

test('leaves out the hero when it is disabled in the site config', async (t) => {
  const html = await buildHome(t, {
    'site/config.ts': await siteConfig((config) =>
      config.replace(/hero: \{\s*enabled: true/, 'hero: {\n    enabled: false')
    ),
    'site/hero.md': '# Hero fixture heading\n',
  });
  assert.doesNotMatch(html, /Hero fixture heading/);
  assert.doesNotMatch(html, /class="hero-content/);
});

test('replaces every author placeholder in the hero', async (t) => {
  const config = await siteConfig((config) => config);
  const author = config.match(/author: '([^']*)'/)![1];
  const html = await buildHome(t, { 'site/hero.md': '# {author}\n\nWritten by {author}.\n' });
  assert.doesNotMatch(html, /\{author\}/);
  assert.match(html, new RegExp(`Written by ${author}\\.`));
});

test('falls back to a localized introduction when the hero file is missing', async (t) => {
  const html = await buildHome(t, { 'site/hero.md': null });
  assert.match(html, /class="hero-content[^>]*><h1>/);
});

test('stops the build when the hero file cannot be read', async (t) => {
  await assert.rejects(
    buildHome(t, {
      'site/config.ts': await siteConfig((config) =>
        config.replace("filePath: 'site/hero.md'", "filePath: 'site/content'")
      ),
    }),
    /site\/content/
  );
});
