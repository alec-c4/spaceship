import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import { test } from 'node:test';

const exec = promisify(execFile);
const project = path.resolve(import.meta.dirname, '..');

test('uses a post canonicalURL in the rendered canonical link and Open Graph URL', async () => {
  const fixture = await mkdtemp(path.join(tmpdir(), 'spaceship-seo-'));
  try {
    for (const name of [
      'src',
      'site',
      'astro.config.mjs',
      'svelte.config.js',
      'tsconfig.json',
      'package.json',
    ]) {
      await cp(path.join(project, name), path.join(fixture, name), { recursive: true });
    }
    await symlink(path.join(project, 'node_modules'), path.join(fixture, 'node_modules'), 'dir');
    const configPath = path.join(fixture, 'astro.config.mjs');
    await writeFile(
      configPath,
      (await readFile(configPath, 'utf8')).replace(
        'resolve: {',
        'resolve: { preserveSymlinks: true,'
      )
    );
    await writeFile(
      path.join(fixture, 'site/content/posts/canonical-regression.md'),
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
    await exec(
      process.execPath,
      [path.join(project, 'node_modules/astro/bin/astro.mjs'), 'build'],
      {
        cwd: fixture,
        maxBuffer: 4 * 1024 * 1024,
      }
    );
    const html = await readFile(
      path.join(fixture, 'dist/posts/canonical-regression/index.html'),
      'utf8'
    );
    assert.match(html, /rel="canonical" href="https:\/\/example.com\/original-post\/"/);
    assert.match(html, /property="og:url" content="https:\/\/example.com\/original-post\/"/);
    const index = await readFile(path.join(fixture, 'dist/posts/index.html'), 'utf8');
    assert.match(index, /rel="canonical" href="https?:\/\/[^"]+\/posts\/?"/);
  } finally {
    await rm(fixture, { recursive: true, force: true });
  }
});
