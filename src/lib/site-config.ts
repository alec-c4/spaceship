import { z } from 'zod';

const comments = z
  .object({
    enabled: z.boolean().default(false),
    repo: z.string().default(''),
    repoId: z.string().default(''),
    category: z.string().default('General'),
    categoryId: z.string().default(''),
    mapping: z
      .enum(['pathname', 'url', 'title', 'og:title', 'specific', 'number'])
      .default('pathname'),
    reactionsEnabled: z.boolean().default(true),
    emitMetadata: z.boolean().default(false),
    inputPosition: z.enum(['top', 'bottom']).default('bottom'),
    theme: z.string().default('preferred_color_scheme'),
    lang: z.string().default('en'),
  })
  .prefault({});

const block = (enabled: boolean, filePath: string) =>
  z
    .object({ enabled: z.boolean().default(enabled), filePath: z.string().default(filePath) })
    .prefault({});

/**
 * The settings of `site/config.ts`. The engine owns this schema: a setting added in a later
 * version gets a default here, so an existing site configuration keeps working after an update.
 */
export const siteConfigSchema = z.looseObject({
  author: z.string(),
  title: z.string(),
  desc: z.string(),
  website: z.url(),
  lang: z.string().default('en-US'),
  ogImage: z.string().default('og.png'),
  social: z.record(z.string(), z.string()).default({}),
  googleAnalyticsId: z.string().optional(),
  homeHeroDescription: z.string().default(''),
  blogDescription: z.string().default(''),
  projectsDescription: z.string().default(''),
  featuredPostsCount: z.number().int().nonnegative().default(3),
  latestPostsCount: z.number().int().nonnegative().default(3),
  homeProjects: z
    .object({
      enabled: z.boolean().default(true),
      count: z.number().int().nonnegative().default(4),
    })
    .prefault({}),
  cta: block(false, 'site/cta.md'),
  hero: block(true, 'site/hero.md'),
  comments,
  /** Old site paths that send visitors to a new path or URL, such as a renamed post. */
  redirects: z
    .record(z.string().startsWith('/', 'An old address starts with /'), z.string().min(1))
    .default({}),
  /** Colors of the generated Open Graph images of posts. */
  ogImageColors: z
    .object({
      background: z.string().default('#0d1117'),
      title: z.tuple([z.string(), z.string()]).default(['#c4b5fd', '#a78bfa']),
      text: z.string().default('#9ca3af'),
      muted: z.string().default('#6b7280'),
    })
    .prefault({}),
});

/** What `site/config.ts` may contain: every setting with a default is optional. */
export type SiteConfigInput = z.input<typeof siteConfigSchema>;
/** The complete settings the engine works with. */
export type SiteConfig = z.output<typeof siteConfigSchema>;

export function parseSiteConfig(input: unknown): SiteConfig {
  const result = siteConfigSchema.safeParse(input);
  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`
    );
    throw new Error(`Invalid settings in site/config.ts:\n${problems.join('\n')}`);
  }
  return result.data;
}
