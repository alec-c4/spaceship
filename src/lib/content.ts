import { getCollection, type CollectionEntry } from 'astro:content';
import { SITE } from '@/config';
import type { PostSummary } from '@/design/types';
import { getPostSlug, getPublishedPosts } from '@/lib/utils/posts';
import { getReadTime } from '@/lib/utils/readTime';

/** Published posts, newest first. Drafts and future posts are left out of production builds. */
export async function getPosts() {
  return (await getPublishedPosts()).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

/** When a post last changed: its update date, or its publication date if it was never updated. */
export function getLastChange(post: CollectionEntry<'posts'>) {
  return post.data.updatedDate ?? post.data.pubDate;
}

/** Posts ordered by their last change, most recent first; the archive keeps the publication order. */
export function sortByLastChange<T extends CollectionEntry<'posts'>>(posts: T[]) {
  return [...posts].sort((a, b) => getLastChange(b).valueOf() - getLastChange(a).valueOf());
}

export function getPostUrl(post: CollectionEntry<'posts'>) {
  return `/posts/${getPostSlug(post)}`;
}

/** A post with the values the engine resolves for it. */
export function getPostSummary(entry: CollectionEntry<'posts'>): PostSummary {
  return {
    entry,
    slug: getPostSlug(entry),
    url: getPostUrl(entry),
    lang: entry.data.lang,
    readTime: getReadTime(entry.body || '', entry.data.lang),
  };
}

const baseLanguage = (lang: string) => lang.toLowerCase().split('-')[0];

/**
 * Published posts that name the project in their `projects`, newest first. A translated post is
 * listed once: in the site language when that version is about the project too.
 */
export async function getProjectPosts(project: CollectionEntry<'projects'>) {
  const posts = (await getPosts()).filter((post) => post.data.projects.includes(project.id));
  const inSiteLanguage = (post: CollectionEntry<'posts'>) =>
    baseLanguage(post.data.lang) === baseLanguage(SITE.lang);
  const siteLanguagePosts = posts.filter(inSiteLanguage);
  const listed = new Set(siteLanguagePosts.map(getPostSlug));
  // Either side of a translation may be the only one that names the other.
  const translated = new Set(
    siteLanguagePosts.flatMap((post) => Object.values(post.data.translatedPosts ?? {}))
  );
  return posts
    .filter(
      (post) =>
        inSiteLanguage(post) ||
        (!translated.has(getPostSlug(post)) &&
          !Object.values(post.data.translatedPosts ?? {}).some((slug) => listed.has(slug)))
    )
    .map(getPostSummary);
}

/** Projects in their `order`. */
/** Projects in their order, closed ones after the active ones. */
export async function getProjects() {
  return (await getCollection('projects')).sort(
    (a, b) => Number(a.data.archived) - Number(b.data.archived) || a.data.order - b.data.order
  );
}

const PROJECT_KINDS = ['open-source', 'startup'] as const;

/** The projects split by kind, open source first, leaving out kinds without projects. */
export async function getProjectSections() {
  const projects = await getProjects();
  return PROJECT_KINDS.map((kind) => ({
    kind,
    projects: projects.filter((project) => project.data.kind === kind),
  })).filter((section) => section.projects.length > 0);
}

/** A project that links straight to its own site has no page of its own. */
export function isExternalProject(project: CollectionEntry<'projects'>) {
  return Boolean(project.data.directLink && project.data.link);
}

export function getProjectUrl(project: CollectionEntry<'projects'>) {
  return isExternalProject(project) && project.data.link
    ? project.data.link
    : `/projects/${project.id}`;
}

/** Appearances, newest first. */
export async function getAppearances() {
  return (await getCollection('appearances')).sort(
    (a, b) => b.data.date.valueOf() - a.data.date.valueOf()
  );
}
