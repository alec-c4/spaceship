/**
 * Documented design entry points. Each template copies an engine default from `source` to a
 * user-owned `target` under site/, which the build then prefers over the engine default.
 */
export const DESIGN_TEMPLATES = [
  {
    name: 'home',
    source: 'src/components/HomePage.astro',
    target: 'site/components/HomePage.astro',
  },
  { name: 'header', source: 'src/components/Header.astro', target: 'site/components/Header.astro' },
  { name: 'footer', source: 'src/components/Footer.astro', target: 'site/components/Footer.astro' },
  {
    name: 'post-card',
    source: 'src/components/PostCard.astro',
    target: 'site/components/PostCard.astro',
  },
  { name: 'layout', source: 'src/layouts/Home.astro', target: 'site/layouts/Home.astro' },
  { name: 'styles', source: 'src/styles/theme.css', target: 'site/theme.css' },
  {
    name: 'post',
    source: 'src/components/PostPage.astro',
    target: 'site/components/PostPage.astro',
  },
  {
    name: 'archive',
    source: 'src/components/PostArchive.astro',
    target: 'site/components/PostArchive.astro',
  },
  {
    name: 'tag',
    source: 'src/components/TagArchive.astro',
    target: 'site/components/TagArchive.astro',
  },
] as const;

export type DesignTemplateName = (typeof DESIGN_TEMPLATES)[number]['name'];

/** Templates that `theme:init` creates, like the editable files of a new application. */
export const STARTER_TEMPLATES: DesignTemplateName[] = ['home', 'layout', 'styles'];
