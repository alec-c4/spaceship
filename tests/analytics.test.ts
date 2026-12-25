import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { access, readFile } from 'node:fs/promises';
import { createServer } from 'node:net';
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

async function freePort() {
  const server = createServer().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address() as { port: number };
  await new Promise((resolve) => server.close(resolve));
  return port;
}

test('keeps analytics out of the dev server, so local visits are not counted', async (t) => {
  const port = await freePort();
  const dev = spawn(
    process.execPath,
    [
      path.join(project, 'node_modules/astro/bin/astro.mjs'),
      'dev',
      '--host',
      '127.0.0.1',
      '--port',
      String(port),
    ],
    { cwd: fixture, stdio: 'ignore' }
  );
  t.after(() => {
    dev.kill();
  });

  let html: string | undefined;
  for (let attempt = 0; attempt < 120 && html === undefined; attempt++) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/`);
      if (response.ok) html = await response.text();
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  assert.ok(html, 'the dev server did not answer');
  assert.doesNotMatch(html, /G-FIXTURE/);
});
