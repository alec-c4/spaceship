import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection } from 'astro:content';
import { SITE } from '@/config';
import type { HomePageProps, PostSummary, ProjectSummary } from '@/design/types';
import { getMessages } from '@/lib/i18n';
import { parseMarkdown } from '@/lib/simple-markdown';
import { getPostSlug, getPublishedPosts } from '@/lib/utils/posts';
import { getReadTime } from '@/lib/utils/readTime';

const RECENT_APPEARANCES = 3;

function getHeroHtml(messages: HomePageProps['messages']) {
  let markdown: string;
  try {
    markdown = readFileSync(join(process.cwd(), SITE.hero.filePath), 'utf-8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      throw new Error(`Cannot read the hero file ${SITE.hero.filePath}`, { cause: error });
    }
    return `<h1>${messages.introduction(SITE.author)}</h1><p>${SITE.homeHeroDescription}</p>`;
  }
  return parseMarkdown(markdown.replaceAll('{author}', SITE.author));
}

export async function getHomePageData(): Promise<HomePageProps> {
  const messages = getMessages(SITE.lang);

  const posts: PostSummary[] = (await getPublishedPosts())
    .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
    .map((entry) => {
      const slug = getPostSlug(entry);
      return {
        entry,
        slug,
        url: `/posts/${slug}`,
        lang: entry.data.lang,
        readTime: getReadTime(entry.body || '', entry.data.lang),
      };
    });

  const projects: ProjectSummary[] = (await getCollection('projects'))
    .sort((a, b) => a.data.order - b.data.order)
    .map((entry) => {
      const external = Boolean(entry.data.directLink && entry.data.link);
      return {
        entry,
        external,
        url: external && entry.data.link ? entry.data.link : `/projects/${entry.id}`,
      };
    });

  const appearances = (await getCollection('appearances'))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf())
    .map((entry) => ({ entry }));

  return {
    site: SITE,
    lang: SITE.lang,
    messages,
    hero: { enabled: SITE.hero.enabled, html: getHeroHtml(messages) },
    posts: {
      all: posts,
      featured: posts.filter((post) => post.entry.data.featured).slice(0, SITE.featuredPostsCount),
      latest: posts.filter((post) => !post.entry.data.featured).slice(0, SITE.latestPostsCount),
    },
    projects: { all: projects, selected: projects.slice(0, SITE.homeProjects.count) },
    appearances: { all: appearances, recent: appearances.slice(0, RECENT_APPEARANCES) },
  };
}
