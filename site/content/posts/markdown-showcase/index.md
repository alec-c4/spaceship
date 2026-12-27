---
title: 'Everything Markdown can do'
description: 'Headings with links, tables, footnotes, task lists, emoji, optimized images and highlighted code: all in plain Markdown.'
pubDate: 2026-02-06
slug: 'markdown-showcase'
updatedDate: 2026-02-12
projects: ['mission-control']
tags: ['markdown', 'guide']
featured: true
---

This post is written in plain Markdown. Its folder, `site/content/posts/markdown-showcase/`, holds the post and its image together. The post was updated after it was published, so it carries an `updatedDate` for readers and search engines.

## Text

Paragraphs support **bold**, _italic_, ~~strikethrough~~, `inline code` and [links](/posts/). Links to other sites, such as [Astro](https://astro.build), open in a new tab. Emoji shortcodes become emoji: :rocket: :sparkles: :milky_way:

> A blockquote sets a thought apart.
>
> It can span several paragraphs.

A footnote keeps an aside out of the way[^1]. Keyboard keys are written as HTML: <kbd>Ctrl</kbd> <kbd>K</kbd> opens the search.

[^1]: Footnotes are collected at the end of the post, with links back to the text.

## Headings

Every heading gets an address and a `#` link that appears on hover, and the table of contents lists them. Copy a link to send someone straight to a section, like [Code](#code).

### A third-level heading

Third-level headings are listed in the table of contents under their section.

## Lists

1. Ordered lists
2. count their items
   - and can hold
   - nested lists

- [x] Task lists show done items
- [ ] and items still to do

## Tables

| Feature          | Markdown | MDX |
| ---------------- | :------: | :-: |
| Tables           |    ✓     |  ✓  |
| Code blocks      |    ✓     |  ✓  |
| Svelte islands   |          |  ✓  |
| Mermaid diagrams |          |  ✓  |

## Images

An image next to the post is optimized at build time: it is compressed, gets a name that changes with its content, and has its size set so the page does not jump while it loads.

![A ringed planet over a purple and teal nebula](./nebula.webp)

Write it with a relative path: `![Description](./nebula.webp)`. Files in `site/assets/` are served as they are, under `/`: `![Description](/og.png)`.

## Code

Code blocks are highlighted in the colors of the current theme. Comments in the code mark lines and words without showing up in the result.

```ts
import { getPosts } from './content';

const posts = await getPosts(); // [!code highlight]
const latest = posts.slice(0, 3);
```

Mark changes as a diff:

```ts
export const SITE = {
  title: 'Spaceship', // [!code --]
  title: 'My Blog', // [!code ++]
  author: 'Astronaut',
};
```

Highlight a word everywhere in a block:

```ts
// [!code word:SITE]
import { SITE } from '@/config';

console.log(SITE.title, SITE.author);
```

The markers are `// [!code highlight]`, `// [!code ++]`, `// [!code --]` and `// [!code word:name]`. Use the comment syntax of the language, such as `# [!code highlight]` in YAML.

Long lines wrap instead of scrolling: `const message = 'This line is long enough to wrap on a phone, so it can be read without scrolling sideways.';`

---

A horizontal rule, like the one above, ends a section of thought.
