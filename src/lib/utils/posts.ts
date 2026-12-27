import { getCollection, type CollectionEntry } from 'astro:content';

/**
 * Get published posts, filtering out drafts and future-dated posts.
 * In development mode:
 * - All posts are returned, including drafts and future-dated posts
 * In production mode:
 * - Draft posts (draft: true) are hidden
 * - Posts with pubDate > today are hidden
 */
export async function getPublishedPosts(): Promise<CollectionEntry<'posts'>[]> {
  const posts = await getCollection('posts');
  assertUniqueSlugs(posts);
  assertKnownProjects(posts, await getCollection('projects'));

  // In development, show all posts including drafts and future-dated ones
  if (import.meta.env.DEV) {
    assertConsistentTags(posts);
    return posts;
  }

  // In production, filter out drafts and future posts
  const now = new Date();
  const published = posts.filter((post: CollectionEntry<'posts'>) => {
    // Hide drafts
    if (post.data.draft) return false;

    // Hide future-dated posts
    if (post.data.pubDate > now) return false;

    return true;
  });
  assertConsistentTags(published);
  return published;
}
/**
 * Get the effective slug for a post.
 * Priority:
 * 1. frontmatter slug
 * 2. Generated date-slug (YYYY-MM-DD-filename)
 */
export function getPostSlug(post: CollectionEntry<'posts'>): string {
  if (post.data.slug) {
    return post.data.slug;
  }

  const date = post.data.pubDate.toISOString().split('T')[0];
  return `${date}-${post.id}`;
}

function assertUniqueSlugs(posts: CollectionEntry<'posts'>[]) {
  const files = new Map<string, string[]>();
  for (const post of posts) {
    const slug = getPostSlug(post);
    files.set(slug, [...(files.get(slug) ?? []), post.filePath ?? post.id]);
  }
  for (const [slug, paths] of files) {
    if (paths.length > 1) {
      throw new Error(`Posts share the slug "${slug}": ${paths.join(', ')}`);
    }
  }
}

// Tag pages are addressed by the tag as written, so two spellings of one tag would split it into
// two pages, and on a case-insensitive file system one page would overwrite the other.
function assertConsistentTags(posts: CollectionEntry<'posts'>[]) {
  const spellings = new Map<string, { tag: string; file: string }>();
  for (const post of posts) {
    for (const tag of post.data.tags) {
      const key = tag.toLowerCase();
      const first = spellings.get(key);
      if (first && first.tag !== tag) {
        throw new Error(
          `Tags differ only in letter case: "${first.tag}" in ${first.file} and "${tag}" in ${post.filePath ?? post.id}. Use one spelling.`
        );
      }
      spellings.set(key, { tag, file: post.filePath ?? post.id });
    }
  }
}

function assertKnownProjects(
  posts: CollectionEntry<'posts'>[],
  projects: CollectionEntry<'projects'>[]
) {
  const ids = new Set(projects.map((project) => project.id));
  for (const post of posts) {
    const unknown = post.data.projects.filter((id) => !ids.has(id));
    if (unknown.length > 0) {
      throw new Error(
        `${post.filePath ?? post.id} names projects that do not exist: ${unknown.join(', ')}. Use the file name of a project in site/content/projects.`
      );
    }
  }
}
