---
title: 'Spaceship guide, part 2: Write your content'
description: 'Posts, projects, appearances and the about page: where each one goes and what it can set.'
pubDate: 2026-02-04
projects: ['mission-control']
tags: ['spaceship', 'guide', 'series']
series:
  id: 'spaceship-guide'
  order: 2
---

All content is in `site/content/`. Each folder is a collection, and the files starting with `_` are templates you can copy.

| Folder                      | Becomes                                                        |
| --------------------------- | -------------------------------------------------------------- |
| `site/content/posts/`       | Blog posts, tag pages, the RSS feed and the search index       |
| `site/content/projects/`    | The projects page and a page for each project                  |
| `site/content/appearances/` | The appearances timeline: talks, podcasts, articles and videos |
| `site/content/about/`       | The about page                                                 |

## A new post

Copy `site/content/posts/_template.md` to a new file. Its name becomes the address of the post:

```yaml
---
title: 'My first post'
description: 'One or two sentences for previews and search engines.'
pubDate: 2026-02-04
tags: ['notes']
---
```

Tags are compared without regard to case, so the build stops if two posts spell a tag differently, such as `Notes` and `notes`.

The [publishing guide](/posts/how-to-publish-posts/) covers every field. [Post options](/posts/post-options/) and [Everything Markdown can do](/posts/markdown-showcase/) show them at work.
