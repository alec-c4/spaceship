import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

const project = path.resolve(import.meta.dirname, '..');
const cleanups: (() => Promise<void>)[] = [];
let fixture: string;

before(async () => {
  const config = await readFile(path.join(project, 'site/config.ts'), 'utf8');
  fixture = await buildSite(
    { after: (fn: () => Promise<void>) => cleanups.push(fn) } as never,
    `---
title: SEO fixture
description: A post that checks metadata.
pubDate: 2020-01-01
updatedDate: 2020-02-01
slug: seo-fixture
ogImage: /images/seo-fixture.png
---
Text.
`,
    undefined,
    {
      // The fixture site has no analytics, whatever the real site configures.
      'site/config.ts': config
        .replace(/website: '[^']*'/, "website: 'https://example.test/'")
        .replace(/googleAnalyticsId: '[^']*'/, "googleAnalyticsId: ''"),
    }
  );
});

after(async () => {
  for (const cleanup of cleanups) await cleanup();
});

function page(file: string) {
  return readFile(path.join(fixture, 'dist', file), 'utf8');
}

function jsonLdUrls(html: string) {
  const urls: string[] = [];
  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g
  )) {
    JSON.stringify(JSON.parse(json), (key, value) => {
      if (typeof value === 'string' && /^https?:/.test(value)) urls.push(value);
      return value;
    });
  }
  return urls;
}

test('builds structured data URLs without doubled slashes when the site URL ends with a slash', async () => {
  for (const file of ['index.html', 'posts/seo-fixture/index.html']) {
    const urls = jsonLdUrls(await page(file)).filter((url) =>
      url.startsWith('https://example.test')
    );
    assert.ok(urls.length > 0, `No structured data URLs in ${file}`);
    for (const url of urls) assert.doesNotMatch(url, /^https:\/\/[^/]+\/\//, url);
  }
});

function meta(html: string, property: string) {
  return html.match(new RegExp(`<meta (?:property|name)="${property}" content="([^"]*)"`))?.[1];
}

test('uses the post ogImage for social previews and structured data', async () => {
  const html = await page('posts/seo-fixture/index.html');
  const image = 'https://example.test/images/seo-fixture.png';
  assert.equal(meta(html, 'og:image'), image);
  assert.equal(meta(html, 'twitter:image'), image);
  assert.ok(jsonLdUrls(html).includes(image));
});

test('describes a post as an article with its publication and update dates', async () => {
  const post = await page('posts/seo-fixture/index.html');
  assert.equal(meta(post, 'og:type'), 'article');
  assert.equal(meta(post, 'article:published_time'), '2020-01-01T00:00:00.000Z');
  assert.equal(meta(post, 'article:modified_time'), '2020-02-01T00:00:00.000Z');
  assert.match(post, /"dateModified":"2020-02-01T00:00:00.000Z"/);
  assert.equal(meta(await page('index.html'), 'og:type'), 'website');
});

test('contacts no analytics host when analytics is not configured', async () => {
  assert.doesNotMatch(await page('index.html'), /googletagmanager/);
});
