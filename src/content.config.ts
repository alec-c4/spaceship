import { defineCollection } from 'astro:content';
import { z } from 'zod';
import { SITE } from '@/config';
import { glob } from 'astro/loaders';
import { withUniqueIds } from '@/lib/content-loader';

const posts = defineCollection({
  loader: withUniqueIds(
    glob({
      pattern: ['**/*.{md,mdx}', '!**/_*'],
      base: './site/content/posts',
    })
  ),
  schema: z
    .object({
      title: z.string(),
      description: z.string(),
      pubDate: z.date(),
      slug: z.string().optional(),
      updatedDate: z.date().optional(),
      tags: z.array(z.string()).default(['others']),
      featured: z.boolean().optional(),
      draft: z.boolean().default(false),
      ogImage: z.string().optional(),
      canonicalURL: z.url().optional(),
      showCTA: z.boolean().default(true),
      showComments: z.boolean().default(true),
      lang: z.string().default(SITE.lang),
      series: z
        .object({
          id: z.string(),
          order: z.number(),
        })
        .optional(),
      translatedPosts: z.record(z.string(), z.string()).optional(), // lang -> slug mapping
      projects: z.array(z.string()).default([]),
    })
    .refine((post) => !post.updatedDate || post.updatedDate >= post.pubDate, {
      message: 'updatedDate is earlier than pubDate',
      path: ['updatedDate'],
    }),
});

const projects = defineCollection({
  loader: withUniqueIds(
    glob({
      pattern: ['**/*.{md,mdx}', '!**/_*'],
      base: './site/content/projects',
    })
  ),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    link: z.url().optional(),
    github: z.url().optional(),
    tags: z.array(z.string()).default([]),
    types: z.array(z.enum(['commercial', 'open-source', 'social'])).default([]),
    kind: z.enum(['open-source', 'startup']).default('open-source'),
    archived: z.boolean().default(false),
    period: z.string().optional(),
    image: z.string().optional(),
    order: z.number().default(0),
    directLink: z.boolean().default(false).optional(),
  }),
});

const appearances = defineCollection({
  loader: withUniqueIds(
    glob({
      pattern: ['**/*.{md,mdx}', '!**/_*'],
      base: './site/content/appearances',
    })
  ),
  schema: z.object({
    title: z.string(),
    event: z.string(),
    date: z.date(),
    type: z.enum(['talk', 'podcast', 'article', 'workshop', 'video']),
    media: z.enum(['video', 'audio', 'text']).optional(),
    link: z.url(),
    description: z.string().optional(),
    lang: z.string().default(SITE.lang),
    duration: z.string().optional(),
  }),
});

const about = defineCollection({
  loader: withUniqueIds(
    glob({
      pattern: ['**/*.{md,mdx}', '!**/_*'],
      base: './site/content/about',
    })
  ),
  schema: z.object({
    title: z.string(),
  }),
});

export const collections = { posts, projects, appearances, about };
