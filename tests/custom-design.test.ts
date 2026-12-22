import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';
import { DESIGN_TEMPLATES } from '../src/design/templates.ts';

const post = `---
title: Design fixture
description: A fixture for personal design
pubDate: 2020-01-01
slug: design-fixture
tags: [design-fixture]
---
Fixture content.
`;

function count(html: string, text: string) {
  return html.split(text).length - 1;
}

const hiddenPosts = {
  'site/content/posts/design-draft.md': `---
title: Hidden draft
description: Draft
pubDate: 2020-01-02
draft: true
slug: design-draft
---
Draft.
`,
  'site/content/posts/design-future.md': `---
title: Hidden future
description: Future
pubDate: 2999-01-01
slug: design-future
---
Future.
`,
};

test('loads site/theme.css on every page after the engine styles', async (t) => {
  const fixture = await buildSite(t, post, undefined, {
    'site/theme.css': ':root { --color-primary: #123456; }\n',
  });
  for (const page of ['index.html', 'posts/index.html', 'posts/design-fixture/index.html']) {
    const html = await readFile(path.join(fixture, 'dist', page), 'utf8');
    const personal = html.indexOf('--color-primary:#123456');
    const engine = html.indexOf('--color-primary:#18181b');
    assert.ok(personal > -1, `Missing personal theme in ${page}`);
    assert.ok(engine > -1, `Missing engine theme in ${page}`);
    assert.ok(personal > engine, `Personal theme must follow the engine theme in ${page}`);
  }
});

test('uses personal header, footer and post card components on every page', async (t) => {
  const fixture = await buildSite(t, post, undefined, {
    'site/components/Header.astro': `---
const { lang } = Astro.props;
---
<header data-personal-header data-lang={lang}>Personal header</header>
`,
    'site/components/Footer.astro': `<footer data-personal-footer>Personal footer</footer>\n`,
    'site/components/PostCard.astro': `---
const { post, slug, readTime } = Astro.props;
---
<article data-personal-card data-slug={slug} data-read-time={readTime}>{post.data.title}</article>
`,
  });
  for (const page of ['index.html', 'posts/index.html', 'posts/tag/design-fixture/index.html']) {
    const html = await readFile(path.join(fixture, 'dist', page), 'utf8');
    assert.ok(html.includes('data-personal-header data-lang="en-US"'), `Header in ${page}`);
    assert.ok(html.includes('data-personal-footer'), `Footer in ${page}`);
    assert.ok(!html.includes('sticky top-0'), `Engine header left in ${page}`);
  }
  for (const page of ['index.html', 'posts/index.html', 'posts/tag/design-fixture/index.html']) {
    const html = await readFile(path.join(fixture, 'dist', page), 'utf8');
    assert.ok(html.includes('data-personal-card'), `Personal post card in ${page}`);
    assert.ok(!html.includes('class="group relative -mx-4'), `Engine post card left in ${page}`);
  }
  for (const page of ['posts/index.html', 'posts/tag/design-fixture/index.html']) {
    const html = await readFile(path.join(fixture, 'dist', page), 'utf8');
    assert.ok(
      html.includes('data-slug="design-fixture" data-read-time="1 min read">Design fixture<'),
      `Post card props in ${page}`
    );
  }
});

test('renders a personal home page with typed data inside the engine document', async (t) => {
  const fixture = await buildSite(t, post, undefined, {
    ...hiddenPosts,
    'site/components/HomePage.astro': `---
import type { HomePageProps } from '@/design/types';

type Props = HomePageProps;
const { site, lang, messages, hero, posts, projects, appearances } = Astro.props;
---
<section data-personal-home data-lang={lang} data-author={site.author}>
  <h1>{messages.latestWriting}</h1>
  <div data-hero set:html={hero.html} />
  <ol>
    {posts.all.map((post) => (
      <li data-url={post.url} data-lang={post.lang} data-read-time={post.readTime}>
        {post.entry.data.title}
      </li>
    ))}
  </ol>
  <p data-selected={\`\${posts.featured.length}/\${posts.latest.length}\`} />
  <ul>{projects.all.map((project) => <li data-project={project.url} data-external={String(project.external)} />)}</ul>
  <p data-selected-projects={projects.selected.length} />
  <ul>{appearances.all.map((item) => <li data-appearance={item.entry.data.link} />)}</ul>
  <p data-recent-appearances={appearances.recent.length} />
</section>
`,
  });
  const html = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  assert.ok(html.includes('data-personal-home data-lang="en-US" data-author="Astronaut"'));
  assert.ok(html.includes('<h1>Latest writing</h1>'));
  assert.ok(!html.includes('class="hero-content'), 'Engine home page left');
  assert.ok(
    html.includes('data-url="/posts/design-fixture" data-lang="en-US" data-read-time="1 min read"')
  );
  assert.ok(!html.includes('Hidden draft'), 'Draft post on the home page');
  assert.ok(!html.includes('Hidden future'), 'Future post on the home page');
  assert.match(html, /data-selected="\d+\/\d+"/);
  assert.match(html, /data-project="\/projects\/spaceship" data-external="false"/);
  assert.match(html, /data-selected-projects="[1-9]\d*"/);
  assert.match(html, /data-appearance="https:/);
  assert.match(html, /data-recent-appearances="[1-9]\d*"/);
  assert.match(html, /<title>Welcome \| Spaceship<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/[^"]+\/"/);
  assert.match(html, /property="og:title" content="Welcome \| Spaceship"/);
  assert.match(html, /type="application\/rss\+xml"/);
  assert.match(html, /type="application\/ld\+json"/);
  assert.equal(count(html, 'component-url="/_astro/SearchModal'), 1);
  assert.equal(count(html, '<header'), 1);
});

test('arranges the home page with a personal layout without duplicating shared parts', async (t) => {
  const fixture = await buildSite(t, post, undefined, {
    'site/layouts/Home.astro': `---
import { Footer } from '@/design/components';
import type { HomeLayoutProps } from '@/design/types';

type Props = HomeLayoutProps;
const { lang } = Astro.props;
---
<div data-personal-layout data-lang={lang}>
  <main data-personal-main><slot /></main>
  <Footer lang={lang} />
</div>
`,
  });
  const html = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  assert.ok(html.includes('<div data-personal-layout data-lang="en-US"><main data-personal-main>'));
  assert.ok(html.includes('class="hero-content'), 'Missing the home page inside the layout');
  assert.equal(count(html, '<header'), 0);
  assert.equal(count(html, '<main'), 1);
  assert.equal(count(html, '<footer'), 1);
  assert.equal(count(html, 'component-url="/_astro/SearchModal'), 1);
  assert.match(html, /rel="canonical" href="https:\/\/[^"]+\/"/);
  const archive = await readFile(path.join(fixture, 'dist/posts/index.html'), 'utf8');
  assert.ok(!archive.includes('data-personal-layout'), 'Home layout used outside the home page');
  assert.equal(count(archive, '<header'), 1);
});

test('uses the engine design and generates nothing when site/ has no design files', async (t) => {
  const removed = { 'site/components': null, 'site/layouts': null, 'site/theme.css': null };
  const fixture = await buildSite(t, post, undefined, removed);
  const html = await readFile(path.join(fixture, 'dist/index.html'), 'utf8');
  assert.ok(html.includes('class="hero-content'), 'Missing the engine home page');
  assert.ok(html.includes('class="group relative -mx-4'), 'Missing the engine post card');
  assert.equal(count(html, '<header'), 1);
  assert.equal(count(html, '<footer'), 1);
  assert.equal(count(html, 'component-url="/_astro/SearchModal'), 1);
  for (const name of Object.keys(removed)) {
    await assert.rejects(access(path.join(fixture, name)), `${name} was generated by the build`);
  }
});

test('resolves exactly the documented design entry points', async () => {
  const design = path.resolve(import.meta.dirname, '../src/design');
  const sources = (
    await Promise.all(
      ['components.ts', 'home.ts', 'theme.ts'].map((file) =>
        readFile(path.join(design, file), 'utf8')
      )
    )
  ).join('\n');
  const resolved = [...sources.matchAll(/'\/(site\/[^']+)'/g)].map((match) => match[1]);
  assert.deepEqual(
    [...new Set(resolved)].sort(),
    DESIGN_TEMPLATES.map((template) => template.target).sort()
  );
});
