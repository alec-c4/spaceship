import { getCollection, type CollectionEntry } from 'astro:content';
import { getPostSlug, getPublishedPosts } from '@/lib/utils/posts';

/** Published posts, newest first. Drafts and future posts are left out of production builds. */
export async function getPosts() {
  return (await getPublishedPosts()).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf()
  );
}

export function getPostUrl(post: CollectionEntry<'posts'>) {
  return `/posts/${getPostSlug(post)}`;
}

/** Projects in their `order`. */
export async function getProjects() {
  return (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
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
