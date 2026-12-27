import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

const post = `---
title: Project sections post
description: A post for the project sections tests.
pubDate: 2020-01-01
slug: project-sections-post
---
Text.
`;

const project = (title: string, fields = '') => `---
title: ${title}
description: A project for the project sections tests.
${fields}
---
Text.
`;

// The tests replace the projects and posts of the site, so they pass on any site.
const onlyProjects = (files: Record<string, string>) => ({
  'site/content/projects': null,
  'site/content/posts': null,
  'site/content/posts/project-sections-post.md': post,
  ...Object.fromEntries(
    Object.entries(files).map(([id, content]) => [`site/content/projects/${id}.md`, content])
  ),
});

const read = (fixture: string, page: string) =>
  readFile(path.join(fixture, 'dist', page, 'index.html'), 'utf8');

/** The header of a project page: its title, badges and links. */
const projectHeader = (html: string) =>
  html.slice(html.indexOf('<h1'), html.indexOf('</header>', html.indexOf('<h1')));

const headings = (html: string) =>
  [...html.matchAll(/<h2[^>]*>\s*([^<]+?)\s*<\/h2>/g)].map((match) => match[1]);

test('splits the projects into open source and startups when both exist', async (t) => {
  const fixture = await buildSite(
    t,
    post,
    undefined,
    onlyProjects({
      library: project('Fixture library', 'order: 1'),
      venture: project('Fixture venture', "kind: 'startup'\norder: 2"),
    })
  );
  const html = await read(fixture, 'projects');

  assert.deepEqual(headings(html), ['Open source', 'Startups']);
  const library = html.indexOf('Fixture library');
  const venture = html.indexOf('Fixture venture');
  assert.ok(html.indexOf('Open source') < library && library < html.indexOf('Startups'));
  assert.ok(html.indexOf('Startups') < venture);
  assert.match(
    html,
    /<h3[^>]*>\s*Fixture library\s*<\/h3>/,
    'Project titles sit below the sections'
  );
});

test('shows no section headings when all projects are of one kind', async (t) => {
  const fixture = await buildSite(
    t,
    post,
    undefined,
    onlyProjects({
      first: project('First venture', "kind: 'startup'\norder: 1"),
      second: project('Second venture', "kind: 'startup'\norder: 2"),
    })
  );
  const html = await read(fixture, 'projects');

  assert.deepEqual(headings(html), ['First venture', 'Second venture']);
  assert.doesNotMatch(html, /Startups/);
});

test('lists closed projects after the active ones of their kind and marks them', async (t) => {
  const fixture = await buildSite(
    t,
    post,
    undefined,
    onlyProjects({
      library: project('Fixture library', 'order: 3'),
      closed: project(
        'Closed venture',
        "kind: 'startup'\narchived: true\nperiod: '2004–2005'\norder: 1"
      ),
      active: project('Active venture', "kind: 'startup'\norder: 2"),
    })
  );
  const list = await read(fixture, 'projects');
  const card = (title: string) =>
    list.slice(list.indexOf(title), list.indexOf('</article>', list.indexOf(title)));

  assert.ok(list.indexOf('Active venture') < list.indexOf('Closed venture'));
  assert.match(card('Closed venture'), />\s*Closed\s*</);
  assert.match(card('Closed venture'), /2004–2005/);
  assert.doesNotMatch(card('Active venture'), />\s*Closed\s*</);

  const page = await read(fixture, 'projects/closed');
  const header = projectHeader(page);
  assert.match(header, />\s*Closed\s*</);
  assert.match(header, /2004–2005/);
  const activePage = await read(fixture, 'projects/active');
  assert.doesNotMatch(projectHeader(activePage), />\s*Closed\s*</);
});

test('names the sections and closed projects in the site language', async (t) => {
  const fixture = await buildSite(
    t,
    post,
    'ru-RU',
    onlyProjects({
      library: project('Fixture library'),
      closed: project('Closed venture', "kind: 'startup'\narchived: true"),
    })
  );
  const html = await read(fixture, 'projects');

  assert.deepEqual(headings(html), ['Опенсорс', 'Стартапы']);
  assert.match(html, />\s*Закрыт\s*</);
});
