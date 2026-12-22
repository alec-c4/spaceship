import type { SiteConfigInput } from '@/config';

// Only author, title, desc and website are required. Every other setting has a default in the
// engine, so a setting added by a later Spaceship version needs no change here.
export const SITE = {
  author: 'Astronaut',
  desc: 'Developer and designer building premium web experiences.',
  title: 'Spaceship',
  ogImage: 'og.png',
  lang: 'en-US',
  website: 'https://spaceship-one.vercel.app',
  social: {
    x: 'https://x.com/astronaut',
    github: 'https://github.com/astronaut',
    telegram: 'https://t.me/astronaut',
    facebook: 'https://facebook.com/astronaut',
  },
  googleAnalyticsId: '', // Example: 'G-XXXXXXXXXX'
  homeHeroDescription:
    'Building premium web experiences with Astro, Svelte, and Tailwind. Focused on performance, aesthetics, and clean code. I am currently working on open-source tools and sharing my journey through writing.',
  blogDescription: 'A collection of thoughts, tutorials, and general web discovery.',
  projectsDescription: 'Things I’ve built that I’m proud of. Many of them are open-source.',

  // Homepage post counts
  featuredPostsCount: 3,
  latestPostsCount: 3,

  // Homepage projects
  homeProjects: {
    enabled: true,
    count: 4,
  },

  // CTA (Call-to-Action) block for blog posts
  cta: {
    enabled: true,
    filePath: 'site/cta.md',
  },

  hero: {
    enabled: true,
    filePath: 'site/hero.md',
  },

  // Giscus comments configuration
  // Get your configuration from https://giscus.app
  comments: {
    enabled: false, // Set to true after filling in the IDs below
    repo: 'alec-c4/spaceship', // Your GitHub repository
    repoId: '', // Get from https://giscus.app - enter repo above and copy the value
    category: 'General', // GitHub Discussions category name
    categoryId: '', // Get from https://giscus.app - select category and copy the value
    mapping: 'pathname',
    reactionsEnabled: true,
    emitMetadata: false,
    inputPosition: 'bottom',
    theme: 'preferred_color_scheme', // Automatically matches your site theme
    lang: 'en',
  },
} satisfies SiteConfigInput;
