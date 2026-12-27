import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';

const post = (slug: string, fields: string) => `---
title: ${slug}
description: A post for the project posts tests.
slug: ${slug}
tags: ['project-posts']
${fields}
---
Text.
`;

const project = (title: string, fields = '') => `---
title: ${title}
description: A project for the project posts tests.
${fields}
---
Text.
`;

// The tests bring their own projects, so they pass on any site, whatever its projects are.
const projects = {
  'site/content/projects/fixture-project.md': project('Fixture project'),
  'site/content/projects/empty-fixture-project.md': project('Empty fixture project'),
  'site/content/projects/external-fixture-project.md': project(
    'External fixture project',
    "link: 'https://example.com/external'\ndirectLink: true"
  ),
};

const projectPage = (fixture: string, id: string) =>
  readFile(path.join(fixture, `dist/projects/${id}/index.html`), 'utf8');

const position = (html: string, slug: string) => html.indexOf(`href="/posts/${slug}"`);

test('shows posts about a project on its page, newest first', async (t) => {
  const fixture = await buildSite(
    t,
    post('older-project-post', "pubDate: 2020-01-01\nprojects: ['fixture-project']"),
    undefined,
    {
      ...projects,
      'site/content/posts/newer-project-post.md': post(
        'newer-project-post',
        "pubDate: 2021-01-01\nprojects: ['fixture-project', 'empty-fixture-project']"
      ),
      'site/content/posts/draft-project-post.md': post(
        'draft-project-post',
        "pubDate: 2021-06-01\ndraft: true\nprojects: ['fixture-project']"
      ),
      'site/content/posts/unrelated-post.md': post('unrelated-post', 'pubDate: 2021-03-01'),
    }
  );
  const html = await projectPage(fixture, 'fixture-project');
  assert.match(html, /Posts about this project/);
  assert.ok(
    html.indexOf('Posts about this project') < html.indexOf('<p>Text.</p>'),
    'The posts come before the project text'
  );
  assert.doesNotMatch(html, /id="project-posts-more"/, 'Three posts or fewer are all shown');
  const older = position(html, 'older-project-post');
  const newer = position(html, 'newer-project-post');
  assert.ok(older !== -1 && newer !== -1, 'Both linked posts are listed');
  assert.ok(newer < older, 'The newer post comes first');
  assert.equal(position(html, 'draft-project-post'), -1, 'Drafts are left out');
  assert.equal(position(html, 'unrelated-post'), -1, 'Posts about other things are left out');
});

test('shows one version of a translated post, in the site language', async (t) => {
  const fixture = await buildSite(
    t,
    post(
      'english-project-post',
      "pubDate: 2021-01-01\nprojects: ['fixture-project']\ntranslatedPosts:\n  ru: 'russian-project-post'"
    ),
    undefined,
    {
      ...projects,
      'site/content/posts/russian-project-post.md': post(
        'russian-project-post',
        "pubDate: 2021-01-01\nlang: ru\nprojects: ['fixture-project']\ntranslatedPosts:\n  en: 'english-project-post'"
      ),
      'site/content/posts/english-one-way.md': post(
        'english-one-way',
        "pubDate: 2019-06-01\nprojects: ['fixture-project']\ntranslatedPosts:\n  ru: 'russian-one-way'"
      ),
      'site/content/posts/russian-one-way.md': post(
        'russian-one-way',
        "pubDate: 2019-06-01\nlang: ru\nprojects: ['fixture-project']"
      ),
      'site/content/posts/russian-only-post.md': post(
        'russian-only-post',
        "pubDate: 2020-01-01\nlang: ru\nprojects: ['fixture-project', 'external-fixture-project']"
      ),
    }
  );
  const html = await projectPage(fixture, 'fixture-project');
  assert.notEqual(
    position(html, 'english-project-post'),
    -1,
    'The site language version is listed'
  );
  assert.equal(position(html, 'russian-project-post'), -1, 'Its translation is left out');
  assert.equal(
    position(html, 'russian-one-way'),
    -1,
    'A translation named only by the site language version is left out'
  );
  assert.notEqual(position(html, 'russian-only-post'), -1, 'A post with no translation is listed');
  const empty = await projectPage(fixture, 'empty-fixture-project');
  assert.doesNotMatch(empty, /Posts about this project/, 'A project without posts has no section');
});

test('stops the build when a post names a project that does not exist', async (t) => {
  await assert.rejects(
    buildSite(t, post('lost-project-post', "pubDate: 2021-01-01\nprojects: ['no-such-project']")),
    (error: Error & { stderr?: string }) => {
      const output = `${error.message}\n${error.stderr ?? ''}`;
      assert.match(output, /no-such-project/);
      assert.match(output, /canonical-regression/);
      return true;
    }
  );
});

test('shows the three latest posts and folds the rest behind show all', async (t) => {
  const fixture = await buildSite(
    t,
    post('first-project-post', "pubDate: 2019-01-01\nprojects: ['fixture-project']"),
    undefined,
    {
      ...projects,
      ...Object.fromEntries(
        [2020, 2021, 2022].map((year) => [
          `site/content/posts/post-${year}.md`,
          post(`post-${year}`, `pubDate: ${year}-01-01\nprojects: ['fixture-project']`),
        ])
      ),
    }
  );
  const html = await projectPage(fixture, 'fixture-project');
  const details = html.indexOf('id="project-posts-more"');
  assert.notEqual(details, -1, 'The older posts are folded away');
  for (const slug of ['post-2022', 'post-2021', 'post-2020']) {
    const at = position(html, slug);
    assert.ok(at !== -1 && at < details, `${slug} is shown`);
  }
  assert.ok(position(html, 'first-project-post') > details, 'The oldest post is folded away');
  assert.match(html, /aria-controls="project-posts-more"[^>]*>\s*Show all \(4\)/);
});
