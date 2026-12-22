import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

async function htmlFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true, recursive: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.html'))
    .map((entry) => path.join(entry.parentPath, entry.name));
}

/** The built file a site path is served from, if there is one. */
function resolvePage(dist: string, pathname: string) {
  const target = path.join(dist, decodeURIComponent(pathname));
  for (const candidate of [target, path.join(target, 'index.html'), `${target}.html`]) {
    if (existsSync(candidate) && !candidate.endsWith(path.sep)) {
      if (candidate === target && !path.extname(target)) continue;
      return candidate;
    }
  }
  return undefined;
}

test('every link inside the site leads to a page and a section that exist', async (t) => {
  const fixture = await buildSite(
    t,
    `---
title: Links fixture
description: A post among the site content.
pubDate: 2020-01-01
---
Text.
`
  );
  const dist = path.join(fixture, 'dist');
  const ids = new Map<string, Set<string>>();
  const idsOf = async (file: string) => {
    if (!ids.has(file)) {
      const html = await readFile(file, 'utf8');
      ids.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])));
    }
    return ids.get(file)!;
  };

  const broken: string[] = [];
  // Partytown's service worker page holds scripts, not links.
  const pages = (await htmlFiles(dist)).filter(
    (page) => !page.includes(`${path.sep}~partytown${path.sep}`)
  );
  for (const page of pages) {
    const html = await readFile(page, 'utf8');
    for (const [, href] of html.matchAll(/\shref="([^"]+)"/g)) {
      if (href === '#' || /^[a-z]+:|^\/\//i.test(href)) continue;
      const url = new URL(href, `https://site.test/${path.relative(dist, page)}`);
      const target =
        url.pathname === new URL(`https://site.test/${path.relative(dist, page)}`).pathname
          ? page
          : resolvePage(dist, url.pathname);
      const from = `/${path.relative(dist, page)}`;
      if (!target) {
        broken.push(`${from} → ${href}`);
      } else if (url.hash && target.endsWith('.html')) {
        const id = decodeURIComponent(url.hash.slice(1));
        if (!(await idsOf(target)).has(id)) broken.push(`${from} → ${href} (no such section)`);
      }
    }
  }
  assert.deepEqual([...new Set(broken)], []);
});
