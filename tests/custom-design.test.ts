import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { buildSite } from './helpers/build-site.ts';
import { SITE } from '../site/config.ts';
import { DESIGN_TEMPLATES } from '../src/design/templates.ts';
import { getMessages } from '../src/lib/i18n.ts';
import { getReadTime } from '../src/lib/utils/readTime.ts';

const messages = getMessages(SITE.lang);
const readTime = getReadTime('Fixture content.', SITE.lang);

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

const entities: Record<string, string> = {
  '&#39;': "'",
  '&#x27;': "'",
  '&quot;': '"',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
};

function captured(html: string, pattern: RegExp) {
  const match = html.match(pattern);
  assert.ok(match, `Missing ${pattern}`);
  return match
    .slice(1)
    .map((value) =>
      value.replace(/&#39;|&#x27;|&quot;|&amp;|&lt;|&gt;/g, (entity) => entities[entity])
    );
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
  // Project cards follow the card tokens, so the theme reaches the projects page too.
  const projects = await readFile(path.join(fixture, 'dist/projects/index.html'), 'utf8');
  const cards = [...projects.matchAll(/<article class="([^"]*)"/g)].map((match) => match[1]);
  assert.ok(cards.length > 0, 'Missing project cards');
  for (const card of cards) {
    for (const token of [
      'p-(--card-padding)',
      'rounded-(--radius-card)',
      '[box-shadow:var(--shadow-card)]',
    ]) {
      assert.ok(card.split(' ').includes(token), `Project card without ${token}`);
    }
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
    assert.deepEqual(
      captured(html, /data-personal-header data-lang="([^"]*)"/),
      [SITE.lang],
      `Header in ${page}`
    );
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
      html.includes(`data-slug="design-fixture" data-read-time="${readTime}">Design fixture<`),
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
  assert.deepEqual(captured(html, /data-personal-home data-lang="([^"]*)" data-author="([^"]*)"/), [
    SITE.lang,
    SITE.author,
  ]);
  assert.deepEqual(captured(html, /<h1>([^<]*)<\/h1>/), [messages.latestWriting]);
  assert.ok(!html.includes('class="hero-content'), 'Engine home page left');
  assert.deepEqual(
    captured(
      html,
      /data-url="\/posts\/design-fixture" data-lang="([^"]*)" data-read-time="([^"]*)"/
    ),
    [SITE.lang, readTime]
  );
  assert.ok(!html.includes('Hidden draft'), 'Draft post on the home page');
  assert.ok(!html.includes('Hidden future'), 'Future post on the home page');
  assert.match(html, /data-selected="\d+\/\d+"/);
  assert.match(html, /data-project="[^"]+" data-external="(true|false)"/);
  assert.match(html, /data-selected-projects="[1-9]\d*"/);
  assert.match(html, /data-appearance="https:/);
  assert.match(html, /data-recent-appearances="[1-9]\d*"/);
  const title = `${messages.welcome} | ${SITE.title}`;
  assert.deepEqual(captured(html, /<title>([^<]*)<\/title>/), [title]);
  assert.match(html, /rel="canonical" href="https:\/\/[^"]+\/"/);
  assert.deepEqual(captured(html, /property="og:title" content="([^"]*)"/), [title]);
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
  assert.deepEqual(
    captured(html, /<div data-personal-layout data-lang="([^"]*)"><main data-personal-main>/),
    [SITE.lang]
  );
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

test('renders personal post, blog and tag pages with typed data inside the engine page', async (t) => {
  const fixture = await buildSite(t, post, undefined, {
    'site/components/PostPage.astro': `---
import type { PostPageProps } from '@/design/types';

type Props = PostPageProps;
const { post, messages, headings, url } = Astro.props;
---
<article data-personal-post data-slug={post.slug} data-url={url} data-lang={post.lang} data-read-time={post.readTime} data-headings={headings.length}>
  <h1>{post.entry.data.title}</h1>
  <p data-label>{messages.blog}</p>
  <div data-body><slot /></div>
</article>
`,
    'site/components/PostArchive.astro': `---
import type { PostArchiveProps } from '@/design/types';

type Props = PostArchiveProps;
const { site, lang, messages, years, tags } = Astro.props;
---
<section data-personal-archive data-lang={lang} data-author={site.author}>
  <h1>{messages.writing}</h1>
  {years.map((group) => <ol data-year={group.year}>{group.posts.map((item) => <li data-url={item.url}>{item.entry.data.title}</li>)}</ol>)}
  {tags.map((tag) => <a data-tag={tag.name} data-count={tag.count} href={tag.url}>{tag.name}</a>)}
</section>
`,
    'site/components/TagArchive.astro': `---
import type { TagArchiveProps } from '@/design/types';

type Props = TagArchiveProps;
const { lang, messages, tag, posts } = Astro.props;
---
<section data-personal-tag data-lang={lang} data-tag={tag}>
  <h1>{messages.topic} {tag}</h1>
  {posts.map((item) => <p data-url={item.url}>{item.entry.data.title}</p>)}
</section>
`,
  });
  const page = await readFile(path.join(fixture, 'dist/posts/design-fixture/index.html'), 'utf8');
  assert.deepEqual(
    captured(
      page,
      /data-personal-post data-slug="design-fixture" data-url="([^"]*)" data-lang="([^"]*)" data-read-time="([^"]*)" data-headings="0"/
    ),
    ['/posts/design-fixture/', SITE.lang, readTime]
  );
  assert.match(page, /<div data-body><p>Fixture content\.<\/p>/);
  assert.ok(!page.includes('class="prose'), 'Engine post page left');
  assert.deepEqual(captured(page, /<title>([^<]*)<\/title>/), [`Design fixture | ${SITE.title}`]);
  assert.match(page, /property="og:type" content="article"/);
  assert.equal(count(page, '<header'), 1);

  const archive = await readFile(path.join(fixture, 'dist/posts/index.html'), 'utf8');
  assert.deepEqual(
    captured(archive, /data-personal-archive data-lang="([^"]*)" data-author="([^"]*)"/),
    [SITE.lang, SITE.author]
  );
  assert.match(
    archive,
    /<ol data-year="2020"><li data-url="\/posts\/design-fixture">Design fixture</
  );
  // The 20 most used tags depend on the site's own posts, so check their shape only.
  const tags = [...archive.matchAll(/data-tag="([^"]+)" data-count="(\d+)" href="([^"]+)"/g)];
  assert.ok(tags.length > 0 && tags.length <= 20, `Unexpected number of tags: ${tags.length}`);
  for (const [, name, total, url] of tags) {
    assert.ok(Number(total) >= 1, `Tag ${name} without posts`);
    assert.equal(url, `/posts/tag/${name}`);
  }
  assert.ok(!archive.includes('class="group relative -mx-4'), 'Engine blog page left');

  const tag = await readFile(
    path.join(fixture, 'dist/posts/tag/design-fixture/index.html'),
    'utf8'
  );
  assert.deepEqual(captured(tag, /data-personal-tag data-lang="([^"]*)" data-tag="([^"]*)"/), [
    SITE.lang,
    'design-fixture',
  ]);
  assert.match(tag, /<p data-url="\/posts\/design-fixture">Design fixture<\/p>/);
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
      ['archive.ts', 'components.ts', 'home.ts', 'post-page.ts', 'theme.ts'].map((file) =>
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
