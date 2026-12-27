---
title: 'Spaceship guide, part 3: Your design and updates'
description: 'Change colors and fonts, replace parts of the page with your own components and keep the engine up to date.'
pubDate: 2026-02-05
projects: ['mission-control']
tags: ['spaceship', 'guide', 'series', 'design']
series:
  id: 'spaceship-guide'
  order: 3
---

## Colors, fonts and spacing

Set design tokens in `site/theme.css`:

```css
:root {
  --color-primary: #1d4ed8;
  --font-sans: 'Inter', system-ui, sans-serif;
  --content-width: 72rem;
}

.dark {
  --color-primary: #93c5fd;
}
```

## Your own components

Copy an engine component into `site/` and change it there:

```bash
pnpm theme:generate header footer post-card
```

Spaceship uses your copy from then on. The home page and its layout in this demo are such copies: see `site/components/HomePage.astro` and `site/layouts/Home.astro`.

## Updates

```bash
git fetch upstream --tags
pnpm engine:update v1.4.0
pnpm theme:diff
```

`pnpm engine:update` brings in the new engine and never touches `site/`. `pnpm theme:diff` then shows how your copies differ from the new defaults, so you can carry over what you want.
