import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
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
title: Analytics fixture
description: A post on a site with analytics.
pubDate: 2020-01-01
slug: analytics-fixture
---
Text.
`,
    undefined,
    {
      'site/config.ts': config.replace(
        /googleAnalyticsId: '[^']*'/,
        "googleAnalyticsId: 'G-FIXTURE'"
      ),
    }
  );
});

after(async () => {
  for (const cleanup of cleanups) await cleanup();
});

function analyticsScripts(html: string) {
  return [...html.matchAll(/<script([^>]*)>([^<]*G-FIXTURE[^<]*)<\/script>/g)].map(
    ([, attributes]) => attributes
  );
}

test('runs analytics on the page itself, so it sees client-side navigation', async () => {
  const html = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  const scripts = analyticsScripts(html);
  assert.equal(scripts.length, 1);
  assert.doesNotMatch(scripts[0], /type=/);
});

test('ships no Partytown worker, which nothing uses any more', async () => {
  await assert.rejects(access(path.join(fixture, 'dist/~partytown')), { code: 'ENOENT' });
});
