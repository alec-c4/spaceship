import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';
import { parseSiteConfig } from '../src/lib/site-config.ts';

const required = {
  author: 'Ada',
  title: 'Notes',
  desc: 'Short notes.',
  website: 'https://example.test',
};

test('fills every setting a site leaves out with the engine default', () => {
  const site = parseSiteConfig(required);
  assert.equal(site.author, 'Ada');
  assert.equal(site.lang, 'en-US');
  assert.equal(site.ogImage, 'og.png');
  assert.deepEqual(site.social, {});
  assert.equal(site.featuredPostsCount, 3);
  assert.equal(site.latestPostsCount, 3);
  assert.deepEqual(site.homeProjects, { enabled: true, count: 4 });
  assert.deepEqual(site.hero, { enabled: true, filePath: 'site/hero.md' });
  assert.deepEqual(site.cta, { enabled: false, filePath: 'site/cta.md' });
  assert.equal(site.comments.enabled, false);
});

test('keeps the defaults of nested settings a site sets only partly', () => {
  const site = parseSiteConfig({
    ...required,
    hero: { enabled: false },
    homeProjects: { count: 2 },
  });
  assert.deepEqual(site.hero, { enabled: false, filePath: 'site/hero.md' });
  assert.deepEqual(site.homeProjects, { enabled: true, count: 2 });
});

test('accepts settings that older engines required and no longer use', () => {
  assert.doesNotThrow(() => parseSiteConfig({ ...required, base: '/' }));
});

test('names the file and every invalid setting in one error', () => {
  assert.throws(
    () => parseSiteConfig({ ...required, website: 'not a url', featuredPostsCount: 'three' }),
    (error: Error) => {
      assert.match(error.message, /site\/config\.ts/);
      assert.match(error.message, /website/);
      assert.match(error.message, /featuredPostsCount/);
      return true;
    }
  );
});

test('requires the settings that have no sensible default', () => {
  assert.throws(() => parseSiteConfig({}), /author[\s\S]*title[\s\S]*desc[\s\S]*website/);
});

test('keeps settings of its own that a site adds for its components', () => {
  const site = parseSiteConfig({ ...required, newsletter: { url: 'https://example.test/join' } });
  assert.deepEqual((site as Record<string, unknown>).newsletter, {
    url: 'https://example.test/join',
  });
});

test('builds a site whose configuration sets only the required settings', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Minimal fixture
description: A post on a minimal site.
pubDate: 2020-01-01
---
Text.
`,
    undefined,
    {
      'site/config.ts': `export const SITE = ${JSON.stringify(required)};\n`,
    }
  );
  const html = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  assert.match(html, /<title>[^<]*Notes<\/title>/);
  assert.match(html, /<html lang="en-US"/);
});

test('stops the build with the invalid settings of the site configuration', async (t) => {
  await assert.rejects(
    buildSite(t, '---\ntitle: x\ndescription: x\npubDate: 2020-01-01\n---\n', undefined, {
      'site/config.ts': `export const SITE = ${JSON.stringify({ ...required, latestPostsCount: -1 })};\n`,
    }),
    (error: Error & { stderr?: string }) => {
      assert.match(
        `${error.message}\n${error.stderr ?? ''}`,
        /site\/config\.ts[\s\S]*latestPostsCount/
      );
      return true;
    }
  );
});

test('keeps the Open Graph image colors of earlier versions by default', () => {
  assert.deepEqual(parseSiteConfig(required).ogImageColors, {
    background: '#0d1117',
    title: ['#c4b5fd', '#a78bfa'],
    text: '#9ca3af',
    muted: '#6b7280',
  });
});
