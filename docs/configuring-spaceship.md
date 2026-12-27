This guide covers all configuration options available in Spaceship and how to customize your blog.

## Configuration File

All site settings are in `site/config.ts`. Only `author`, `title`, `desc` and `website` are required: every other setting has a default in the engine, and the build stops with the names of any invalid values. `satisfies SiteConfigInput` gives you type checking and autocompletion.

## Basic Site Information

```typescript
import type { SiteConfigInput } from '@/config';

export const SITE = {
  author: 'Your Name',
  title: 'Your Blog Title',
  desc: 'Your blog description',
  website: 'https://yourdomain.com',
  lang: 'en-US',
  ogImage: 'og.png',
  // ...
} satisfies SiteConfigInput;
```

### Key Fields

- **author**: Your name (appears in footer, meta tags)
- **title**: Site title (browser tab, SEO)
- **desc**: Site description (SEO, social sharing)
- **website**: Full URL of your site
- **lang**: Language code (e.g., 'en-US', 'ru-RU')
- **ogImage**: Default Open Graph image
- **ogImageColors**: Colors of the generated post images: `background`, `title` (two gradient colors), `text` and `muted`

## Redirects

When a post or page moves, keep its old address working with `redirects`. Each key is an old path of the site, starting with `/`; each value is the new path or a full URL:

```typescript
redirects: {
  '/posts/old-name': '/posts/new-name',
  '/images/photo.png': '/posts/new-name',
},
```

The build writes a page at the old address that sends visitors and search engines on to the new one. Keep redirects here rather than in `astro.config.mjs`: that file belongs to the engine, and `pnpm engine:update` would conflict with your change.

## Social Links

```typescript
social: {
  x: 'https://x.com/yourusername',
  github: 'https://github.com/yourusername',
  telegram: 'https://t.me/yourusername',
  facebook: 'https://facebook.com/yourusername',
}
```

You can add, remove, or modify social links. They appear in the homepage hero section.

## Homepage Configuration

### Hero Section

```typescript
homeHeroDescription: 'Your bio or tagline that appears on the homepage';
```

### Post Counts

Control how many posts show on the homepage:

```typescript
featuredPostsCount: 1,  // Number of featured posts
latestPostsCount: 3,    // Number of latest posts
```

**Note:** Featured posts are those with `featured: true` in frontmatter.

## Content Descriptions

```typescript
blogDescription: 'Description shown on /posts page',
projectsDescription: 'Description shown on /projects page'
```

## CTA (Call-to-Action) Configuration

```typescript
cta: {
  enabled: true,
  filePath: 'site/cta.md',
}
```

- **enabled**: Global toggle for CTA blocks
- **filePath**: Path to markdown file with CTA content

### Customizing CTA Content

Edit `site/cta.md`:

```markdown
# 💼 Hire me if you like this post

I'm available for **freelance projects** and **full-time opportunities**.

Whether you need:

- A modern, performant website
- Technical consultation
- Code review and optimization

[Get in touch](mailto:your@email.com)
```

The CTA appears at the end of each post (unless disabled via frontmatter).

## Comments Configuration

Spaceship uses [Giscus](https://giscus.app) for comments powered by GitHub Discussions.

```typescript
comments: {
  enabled: true,
  repo: 'username/repo',
  repoId: 'R_xxxxx',
  category: 'General',
  categoryId: 'DIC_xxxxx',
  mapping: 'pathname',
  reactionsEnabled: true,
  emitMetadata: false,
  inputPosition: 'bottom',
  theme: 'preferred_color_scheme',
  lang: 'en',
}
```

### Getting Giscus Configuration

1. Visit [giscus.app](https://giscus.app)
2. Enter your repository name
3. Configure options
4. Copy the configuration values

### Options Explained

- **enabled**: Master toggle for comments
- **repo**: GitHub repository (format: `username/repo`)
- **repoId**: Repository ID from giscus.app
- **category**: Discussion category name
- **categoryId**: Category ID from giscus.app
- **mapping**: How to map posts to discussions
  - `pathname`: Use URL path (recommended)
  - `url`: Use full URL
  - `title`: Use post title
- **reactionsEnabled**: Allow reactions on comments
- **theme**: Color scheme
  - `preferred_color_scheme`: Auto-match site theme
  - `light`: Always light
  - `dark`: Always dark
- **lang**: Language code

### Requirements for Giscus

1. **Public repository**
2. **GitHub Discussions enabled**
   - Go to repo Settings → Features → Discussions
3. **giscus app installed**
   - Visit [github.com/apps/giscus](https://github.com/apps/giscus)
   - Install and grant access to your repo

## Analytics

```typescript
googleAnalyticsId: 'G-XXXXXXXXXX';
```

Add your Google Analytics 4 measurement ID. Leave empty to disable.

## Content Collections

Content is organized in `site/content/`:

```
site/content/
├── posts/          # Blog posts
├── projects/       # Portfolio projects
├── appearances/    # Talks, podcasts, articles
└── about/          # About page content
```

### Posts Schema

See [How to Publish Posts](/posts/how-to-publish-posts) for full details.

### Projects Schema

```yaml
---
title: 'Project Name'
description: 'Brief description'
link: 'https://project-url.com'
github: 'https://github.com/user/repo' # Optional
tags: ['astro', 'svelte']
types: ['commercial', 'open-source', 'social']
kind: 'open-source' # open-source (default) or startup
archived: false # true for a closed project
period: '2019–2021' # Optional, shown as written
image: '/images/project.png' # Optional
order: 0 # Display order (lower = first)
directLink: true # Link directly to project vs detail page
---
```

When the site has projects of both kinds, the projects page shows them in two sections, "Open source" and "Startups"; with one kind it shows a single list without headings. `types` only adds badges to a card and does not choose its section. Closed projects come after the active ones of their section and carry a "Closed" badge on their card and page, next to `period` when it is set.

Posts name the projects they are about with `projects` in their frontmatter, and a project page lists them; see [How to Publish Posts](/posts/how-to-publish-posts#posts-about-a-project).

### Appearances Schema

```yaml
---
title: 'Talk Title'
event: 'Conference Name'
date: 2026-02-01
type: 'talk' # talk, podcast, article, workshop, video
media: 'video' # video, audio, text
link: 'https://youtube.com/watch?v=xxx'
description: 'Optional description'
language: 'English'
duration: '45 minutes'
---
```

## Styling & Theming

Spaceship uses CSS custom properties for theming. Override them in `site/theme.css`, which is loaded after the engine styles and survives engine updates:

```css
:root {
  --color-primary: #1d4ed8;
  --content-width: 72rem;
}

.dark {
  --color-primary: #93c5fd;
}
```

The full list of tokens, the home page, layout and component replacements and the `theme:init` and `theme:generate` commands are described in [Individual design](custom-design.md).

## Updating Spaceship

Run `pnpm engine:update` to bring a newer engine into your project. It applies the engine changes with a three-way merge, keeps your own dependencies and never touches `site/`. It fetches the engine from the Spaceship repository and leaves no Spaceship branches, tags or remotes in yours:

```bash
pnpm engine:update v1.4.0
pnpm install && pnpm check && pnpm test
```

Do not merge the Spaceship repository into yours: it would also bring the template's demo content into `site/`. See [Updating Spaceship](updating.md) for details.

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Framework: Astro
4. Build command: `pnpm build`
5. Output directory: `dist`

### Netlify

1. Push to GitHub
2. New site from Git
3. Build command: `pnpm build`
4. Publish directory: `dist`

### Cloudflare Pages

1. Push to GitHub
2. Create new project
3. Build command: `pnpm build`
4. Build output: `dist`

## Environment Variables

For production, you may want to set:

```bash
SITE_URL=https://yourdomain.com
```

This ensures correct URLs in RSS feeds, sitemaps, and social cards.

## Performance Tips

1. **Optimize images** before uploading
2. **Use WebP/AVIF** formats
3. **Minimize custom components** in MDX
4. **Enable compression** on your host
5. **Use a CDN** for static assets

## Troubleshooting

### Build Fails

```bash
pnpm install  # Reinstall dependencies
rm -rf node_modules .astro
pnpm install
pnpm build
```

### Port Already in Use

```bash
pnpm dev -- --port 3000  # Use different port
```

### Hot Reload Not Working

1. Check file watcher limits (Linux)

```bash
echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

2. Try clearing cache

```bash
rm -rf .astro
pnpm dev
```

## Customization Ideas

### Add a Newsletter

Integrate with:

- ConvertKit
- Buttondown
- Revue
- Substack

### Add Search

Spaceship includes basic search. Enhance with:

- Algolia
- Pagefind
- Fuse.js

### Custom Components

Keep your own components in `site/` so that engine updates never touch them, for example in `site/components/`, and import them with a relative path. Components the engine offers to posts come from `@/mdx`:

```mdx
import MyComponent from '../../components/MyComponent.svelte';
import { Mermaid } from '@/mdx';

<MyComponent client:load />
<Mermaid
  client:visible
  chart={`flowchart LR
  A --> B`}
/>
```

Do not import other files from `src/` in posts: an update may rename or remove them.

## Getting Help

- **Documentation**: Check this guide and [How to Publish Posts](/posts/how-to-publish-posts)
- **Issues**: [GitHub Issues](https://github.com/alec-c4/spaceship/issues)
- **Discussions**: [GitHub Discussions](https://github.com/alec-c4/spaceship/discussions)

---

**Happy blogging with Spaceship! 🚀**
