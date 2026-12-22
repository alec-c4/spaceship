import type { MarkdownHeading } from 'astro';
import type { CollectionEntry } from 'astro:content';
import type { SiteConfig } from '@/config';
import type { getMessages } from '@/lib/i18n';

export type Messages = ReturnType<typeof getMessages>;

/** A published post with the values the engine resolves for it. */
export interface PostSummary {
  entry: CollectionEntry<'posts'>;
  slug: string;
  url: string;
  lang: string;
  readTime: string;
}

export interface ProjectSummary {
  entry: CollectionEntry<'projects'>;
  /** The project page, or the project's own site when it opts into a direct link. */
  url: string;
  external: boolean;
}

export interface AppearanceSummary {
  entry: CollectionEntry<'appearances'>;
}

/** Props of site/components/HomePage.astro. Lists are sorted; selections follow site/config.ts. */
export interface HomePageProps {
  site: SiteConfig;
  lang: string;
  messages: Messages;
  hero: { enabled: boolean; html: string };
  posts: { all: PostSummary[]; featured: PostSummary[]; latest: PostSummary[] };
  projects: { all: ProjectSummary[]; selected: ProjectSummary[] };
  appearances: { all: AppearanceSummary[]; recent: AppearanceSummary[] };
}

/** Props of site/layouts/Home.astro. The home page is passed as the default slot. */
export interface HomeLayoutProps {
  lang: string;
}

/** Props of site/components/PostPage.astro. The rendered post content is the default slot. */
export interface PostPageProps {
  post: PostSummary;
  messages: Messages;
  /** Headings of the post, for a table of contents. */
  headings: MarkdownHeading[];
  /** The path of the page, such as /posts/my-post. */
  url: string;
}

/** Props of site/components/PostArchive.astro, the blog page. */
export interface PostArchiveProps {
  site: SiteConfig;
  lang: string;
  messages: Messages;
  /** Posts grouped by publication year, newest first. */
  years: { year: string; posts: PostSummary[] }[];
  /** The most used tags, most used first. */
  tags: { name: string; count: number; url: string }[];
}

/** Props of site/components/TagArchive.astro, the page of one tag. */
export interface TagArchiveProps {
  lang: string;
  messages: Messages;
  tag: string;
  /** Posts with the tag, newest first. */
  posts: PostSummary[];
}
