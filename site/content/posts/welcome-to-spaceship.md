---
title: 'Welcome to Spaceship'
description: 'A tour of the demo site: every page here shows one feature of the engine, and its source in site/content shows how to use it.'
pubDate: 2026-02-10
slug: 'welcome-to-spaceship'
tags: ['spaceship', 'guide']
featured: true
translatedPosts:
  ru: 'dobro-pozhalovat'
---

Spaceship is a blog and portfolio engine built with Astro, Svelte and Tailwind. Your site lives in `site/`: posts, projects, talks, settings and design. The engine in `src/` turns it into a fast static site and can be updated without touching your content.

Every page of this demo shows a feature. Open its source in `site/content/` to see how it is written.

## Writing

| Post                                                    | What it shows                                                                    |
| ------------------------------------------------------- | -------------------------------------------------------------------------------- |
| [Everything Markdown can do](/posts/markdown-showcase/) | Tables, footnotes, task lists, emoji, optimized images, code highlighting        |
| [Interactive posts with MDX](/posts/interactive-post/)  | Svelte components and Mermaid diagrams inside a post                             |
| [Post options](/posts/post-options/)                    | Canonical URL, custom social image, posts without the call to action or comments |
| [Spaceship guide](/posts/spaceship-guide-1-setup/)      | A series: posts linked in order, with navigation between parts                   |
| [Добро пожаловать](/posts/dobro-pozhalovat/)            | A translation: this post in Russian, with its own address and interface language |

Posts with a `slug` in their frontmatter get that address, like [this one](/posts/welcome-to-spaceship/). The others get the publication date and the file name, like [part 2 of the guide](/posts/2026-02-04-spaceship-guide-2-writing/).

Two posts appear only while you run `pnpm dev`: a **draft** and a **scheduled** post dated in the future. A production build leaves them out.

## Around the site

- **Home page**: the introduction from `site/hero.md`, featured posts, latest posts and projects. Each section is a setting in `site/config.ts`.
- **[Blog](/posts/)** and **tags**: every tag has its own page, such as [#guide](/posts/tag/guide/).
- **[Projects](/projects/)**: a project opens its own page, or goes straight to its website.
- **[Appearances](/appearances/)**: talks, podcasts, articles, workshops and videos, with their language.
- **[About](/about/)**: a page written in Markdown.
- **Search** (<kbd>Ctrl</kbd> <kbd>K</kbd> or <kbd>⌘</kbd> <kbd>K</kbd>), the **theme** menu and the **language** switch are in the header.
- **RSS** at [/rss.xml](/rss.xml), a sitemap, structured data for search engines and a generated social image for every post.

## Make it yours

Replace the demo content in `site/content/`, set your name and links in `site/config.ts`, and change colors and fonts in `site/theme.css`. The [configuration guide](/posts/configuring-spaceship/) and [publishing guide](/posts/how-to-publish-posts/) cover the details. When a new Spaceship version comes out, `pnpm engine:update` brings it in and leaves `site/` as it is.
