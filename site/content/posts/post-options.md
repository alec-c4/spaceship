---
title: 'Post options'
description: 'A post that sets a canonical URL and its own social image, and leaves out the call to action and the comments.'
pubDate: 2026-02-08
slug: 'post-options'
tags: ['spaceship', 'guide']
canonicalURL: 'https://example.com/original-post'
ogImage: '/og.png'
showCTA: false
showComments: false
projects: ['mission-control']
---

This post uses the optional fields of the frontmatter. Each one changes something you can see on this page or in its source:

```yaml
---
title: 'Post options'
description: 'A post that sets a canonical URL…'
pubDate: 2026-02-08
tags: ['spaceship', 'guide']
canonicalURL: 'https://example.com/original-post' # [!code highlight]
ogImage: '/og.png' # [!code highlight]
showCTA: false # [!code highlight]
showComments: false # [!code highlight]
projects: ['mission-control'] # [!code highlight]
---
```

## canonicalURL

The post was first published elsewhere. Search engines are pointed to the original through `<link rel="canonical">`, so the copy here does not compete with it.

## ogImage

Social networks show this image when the post is shared. Without the field, Spaceship draws an image with the post title and date; see [any other post](/posts/markdown-showcase/) for one. A path that starts with `/` points to a file in `site/assets/`.

## showCTA and showComments

The call to action from `site/cta.md` is left out at the end of this post, and so are the comments. Both are on by default; the comments also need the Giscus settings in `site/config.ts`.

## projects

This post is about the [Mission Control](/projects/mission-control/) project, so the project page lists it under its posts.

## Other fields

- `updatedDate` tells readers and search engines when the post last changed, and lists the post first among the latest posts: see [Everything Markdown can do](/posts/markdown-showcase/).
- `featured: true` puts a post in the featured section of the home page.
- `draft: true` keeps a post out of the production build.
- `series` and `translatedPosts` link posts together: see the [Spaceship guide](/posts/spaceship-guide-1-setup/) and the [Russian translation of the welcome post](/posts/dobro-pozhalovat/).
