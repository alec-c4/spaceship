---
title: 'Spaceship guide, part 1: Set up your site'
description: 'Create a site from the template, run it locally and fill in your settings.'
pubDate: 2026-02-03
slug: 'spaceship-guide-1-setup'
projects: ['mission-control']
tags: ['spaceship', 'guide', 'series']
series:
  id: 'spaceship-guide'
  order: 1
---

This guide is a series: its posts share a `series.id` and are ordered by `series.order`. Every part links to the others, and the next part follows below.

## Create the site

Create a repository from the Spaceship template, then:

```bash
pnpm install
pnpm dev
```

The site opens at `http://localhost:4321`. Drafts and scheduled posts are visible while it runs.

## Fill in your settings

Open `site/config.ts`. Only four settings are required:

```ts
import type { SiteConfigInput } from '@/config';

export const SITE = {
  author: 'Your Name',
  title: 'Your Blog',
  desc: 'What your blog is about',
  website: 'https://example.com',
} satisfies SiteConfigInput;
```

Everything else has a default. When a value is wrong, the build stops and names it. The [configuration guide](/posts/configuring-spaceship/) lists every setting.
