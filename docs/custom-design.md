# Individual design

Spaceship separates the engine from your site, in the same way a Rails application owns its views while the framework provides defaults and generators:

- `src/` is the engine. It contains the default design, which also serves as the template for your own files. An engine update replaces `src/`.
- `site/` belongs to you: content, configuration, assets and your design. An engine update never touches it, and the generators never overwrite a file in it.

Never edit files in `src/` to change the design: an engine update would replace your changes. Work only in `site/`.

## Getting started

1. Run `pnpm dev` and open the home page. Saving, creating or deleting a file below updates the page without a restart.
2. Check that `site/components/HomePage.astro`, `site/layouts/Home.astro` and `site/theme.css` exist. A new site has them. A site created before these files existed gets them with `pnpm theme:init`, which never touches existing files.
3. Pick the file for what you want to change:

| I want to…                                                     | Edit                                | First run                       |
| -------------------------------------------------------------- | ----------------------------------- | ------------------------------- |
| Change colors, fonts, page width, spacing, corners, shadows    | `site/theme.css`                    | —                               |
| Rewrite the hero, reorder, remove or add home page sections    | `site/components/HomePage.astro`    | —                               |
| Change the home page width or where its header and footer go   | `site/layouts/Home.astro`           | —                               |
| Change the header on every page (title, navigation, controls)  | `site/components/Header.astro`      | `pnpm theme:generate header`    |
| Change the footer on every page                                | `site/components/Footer.astro`      | `pnpm theme:generate footer`    |
| Change how a post looks in lists (home, archive and tag pages) | `site/components/PostCard.astro`    | `pnpm theme:generate post-card` |
| Change the post page (header, table of contents, sharing)      | `site/components/PostPage.astro`    | `pnpm theme:generate post`      |
| Change the blog page (years, popular tags)                     | `site/components/PostArchive.astro` | `pnpm theme:generate archive`   |
| Change the page of a tag                                       | `site/components/TagArchive.astro`  | `pnpm theme:generate tag`       |
| Change texts, links, counts and features                       | `site/config.ts`, `site/hero.md`    | —                               |

4. Before publishing, run `pnpm check` and `pnpm build`.

To go back to the default design for one part, delete its file in `site/`: the engine default is used again. To start a file again from the current default, delete it and run its generator.

### Examples

Recolor the site and use a serif for headings, in `site/theme.css`:

```css
:root {
  --color-primary: #1d4ed8;
  --font-heading: 'Georgia', serif;
}

.dark {
  --color-primary: #93c5fd;
}
```

Show every project on the home page instead of a selection, in `site/components/HomePage.astro`: replace `projects.selected` with `projects.all`. To remove a section, delete its `<section>` block; to move one, move the block. Each section starts with a comment such as `{/* 4. Projects */}`.

Split the page into your own components: create a file such as `site/components/Intro.astro` and import it with a relative path:

```astro
---
import Intro from './Intro.astro';
---

<Intro text={hero.html} />
```

Use Tailwind classes freely in `site/`: the build scans these files and generates the classes they use. Prefer the token utilities such as `rounded-(--radius-card)` and `gap-(--section-gap)` so that `site/theme.css` keeps controlling them.

### What stays in the engine

- The `<head>`: SEO, canonical link, Open Graph and Twitter tags, RSS link, JSON-LD, analytics, fonts and the search dialog. Every page, yours included, gets them automatically.
- Routes, content loading, draft and future post filtering, sorting and localization.
- The frame of pages other than the home page. Posts, archives, tags, projects, appearances, the about page and the 404 page use your `Header`, `Footer`, `PostCard` and `site/theme.css`, but not your home page layout.

## Entry points

The build looks for these files in `site/`. When one exists it replaces the engine default; when it is missing the engine default is used. The choice is made at build time, and only the files in this table take part. Other files in `site/components/` are ordinary components you can import from your own files.

| Your file                           | Replaces                           | Used on                                  | Generator name |
| ----------------------------------- | ---------------------------------- | ---------------------------------------- | -------------- |
| `site/components/HomePage.astro`    | `src/components/HomePage.astro`    | Home page content                        | `home`         |
| `site/layouts/Home.astro`           | `src/layouts/Home.astro`           | Home page frame                          | `layout`       |
| `site/components/Header.astro`      | `src/components/Header.astro`      | Every page                               | `header`       |
| `site/components/Footer.astro`      | `src/components/Footer.astro`      | Every page                               | `footer`       |
| `site/components/PostCard.astro`    | `src/components/PostCard.astro`    | Home page, archive and tag pages         | `post-card`    |
| `site/theme.css`                    | nothing (optional)                 | Every page                               | `styles`       |
| `site/components/PostPage.astro`    | `src/components/PostPage.astro`    | Post pages, inside the engine page frame | `post`         |
| `site/components/PostArchive.astro` | `src/components/PostArchive.astro` | Blog page `/posts`                       | `archive`      |
| `site/components/TagArchive.astro`  | `src/components/TagArchive.astro`  | Tag pages `/posts/tag/…`                 | `tag`          |

A new Spaceship site already contains `site/components/HomePage.astro`, `site/layouts/Home.astro` and `site/theme.css`, copied from the engine. Edit them directly.

## How the home page is built

```text
src/pages/index.astro          loads the data, keeps the route
└── Document (engine)          <head>, SEO, canonical link, Open Graph, RSS link,
    │                          JSON-LD, analytics, fonts, styles, search dialog
    └── site/layouts/Home      page width, header and footer placement, <main>
        └── site/components/HomePage   hero, sections, grids, cards
```

The document shell always stays in the engine, so a personal layout cannot lose metadata or render the search dialog twice. Render the header and footer only in your layout: the shell renders neither.

### `HomePage` props

`site/components/HomePage.astro` receives `HomePageProps` from `@/design/types`:

```astro
---
import type { HomePageProps } from '@/design/types';

type Props = HomePageProps;
const { site, lang, messages, hero, posts, projects, appearances } = Astro.props;
---
```

| Prop                 | Contents                                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------------------- |
| `site`               | `SITE` from `site/config.ts`.                                                                        |
| `lang`               | `SITE.lang`, the language of the home page.                                                          |
| `messages`           | Interface strings for `lang` (English or Russian).                                                   |
| `hero.enabled`       | `SITE.hero.enabled`. The default home page leaves out the hero when it is `false`.                   |
| `hero.html`          | `site/hero.md` rendered to HTML, with `{author}` replaced. Falls back to a localized introduction.   |
| `posts.all`          | Every published post, newest first.                                                                  |
| `posts.featured`     | Featured posts, limited by `SITE.featuredPostsCount`.                                                |
| `posts.latest`       | Posts that are not featured, recently updated first, limited by `SITE.latestPostsCount`.             |
| `projects.all`       | Every project, sorted by `order`.                                                                    |
| `projects.selected`  | The first `SITE.homeProjects.count` projects. Check `site.homeProjects.enabled` before showing them. |
| `appearances.all`    | Every appearance, newest first.                                                                      |
| `appearances.recent` | The three most recent appearances.                                                                   |

Each post is a `PostSummary`: `entry` (the content collection entry), `slug`, `url` (`/posts/<slug>`), `lang` and a localized `readTime`. Drafts and future posts are already removed in production builds. Each project is a `ProjectSummary`: `entry`, `url` and `external` (`true` when the project links directly to its own site). Each appearance is `{ entry }`.

Use the full lists to build any arrangement: a single column, a grid of every project, posts grouped by tag, and so on. Content loading, publication filtering, slugs and sorting stay in the engine.

### `Home` layout props

`site/layouts/Home.astro` receives `HomeLayoutProps` (`{ lang }`) and renders the home page through its default `<slot />`. It decides the page width, where the header and footer go, and whether to use them at all. Import the header and footer from `@/design/components` so that your own `Header` or `Footer`, if any, is used:

```astro
---
import { Footer, Header } from '@/design/components';
import type { HomeLayoutProps } from '@/design/types';

type Props = HomeLayoutProps;
const { lang } = Astro.props;
---

<div class="max-w-(--content-width) mx-auto container-padding">
  <Header {lang} />
  <main class="py-12 sm:py-16 lg:py-24">
    <slot />
  </main>
  <Footer {lang} />
</div>
```

Other pages keep the engine frame, but use your `Header` and `Footer`.

### Component props

| Component  | Props                                                                                             |
| ---------- | ------------------------------------------------------------------------------------------------- |
| `Header`   | `lang?: string` — the page language; falls back to `SITE.lang`.                                   |
| `Footer`   | `lang?: string` — the page language; falls back to `SITE.lang`.                                   |
| `PostCard` | `post` (the post entry), `slug` (the resolved slug), `readTime` (formatted in the post language). |

### Post, blog and tag page props

The engine still loads the data, writes the title, description, canonical URL, social image and structured data of these pages, and puts them in the page frame with the header and footer. Your component renders what goes inside.

| Component     | Props                                                                                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PostPage`    | `post` (`entry`, `slug`, `url`, `lang`, `readTime`), `messages` in the post language, `headings` for a table of contents, `url` (the page path). The rendered post is the default `<slot />`. |
| `PostArchive` | `site`, `lang`, `messages`, `years` (`{ year, posts }`, newest first), `tags` (`{ name, count, url }`, the 20 most used).                                                                     |
| `TagArchive`  | `lang`, `messages`, `tag`, `posts` (newest first).                                                                                                                                            |

The types are `PostPageProps`, `PostArchiveProps` and `TagArchiveProps` from `@/design/types`. The engine post page uses `CTABlock` and `SeriesNavigation` from `@/design/post`, and `Breadcrumbs`, `TableOfContents`, `SocialShare`, `Comments` and `LanguageSelector` from `@/components/*.svelte`; your copy can use them too.

Personal components can reuse the engine controls `@/components/Search.svelte`, `@/components/ThemeToggle.svelte` and `@/components/LanguageSelector.svelte`, and helpers such as `getMessages` and `formatDate` from `@/design/helpers`. Use `PostCard` from `@/design/components` to pick up a personal card. Do not import `@/design/home` from a personal component.

## Theme and design tokens

`site/theme.css` is loaded on every page after the engine styles and outside any cascade layer. Its rules therefore take precedence over all engine styles, which live in Tailwind's `theme`, `base` and `utilities` layers, regardless of selector specificity. Removing the file restores the default design.

Change tokens rather than Tailwind classes: put light values in `:root` and dark values in `.dark`. A value set only in `:root` also applies in dark mode.

```css
:root {
  --color-primary: #1d4ed8;
  --font-heading: 'Georgia', serif;
  --content-width: 72rem;
  --radius-card: 0.25rem;
}

.dark {
  --color-primary: #93c5fd;
}
```

| Group   | Token                        | Default                                                                                                          |
| ------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Colors  | `--color-background`         | `#ffffff`, dark `#212737`                                                                                        |
|         | `--color-foreground`         | `#09090b`, dark `#eaedf3`                                                                                        |
|         | `--color-primary`            | `#18181b`, dark `#f2d5cf` (links on hover, accents)                                                              |
|         | `--color-primary-foreground` | `#fafafa`, dark `#303446`                                                                                        |
|         | `--color-secondary`          | `#f4f4f5`, dark `#292c3c` (project cards)                                                                        |
|         | `--color-muted-foreground`   | `#18181b`, dark `#d1d5dc` (secondary text)                                                                       |
|         | `--color-accent`             | `#f4f4f5`, dark `#292c3c` (hover backgrounds)                                                                    |
|         | `--color-card`               | `#ffffff`, dark `#303446` (search dialog)                                                                        |
|         | `--color-border`             | `#e4e4e7`, dark `#494d64`                                                                                        |
|         | `--color-ring`               | `#18181b`, dark `#f2d5cf` (focus outline)                                                                        |
| Fonts   | `--font-sans`                | `'Outfit', 'Inter', ui-sans-serif, system-ui, sans-serif`                                                        |
|         | `--font-heading`             | `var(--font-sans)`                                                                                               |
| Width   | `--content-width`            | `64rem`; `80rem` from 1920px                                                                                     |
| Spacing | `--page-gutter`              | `1rem`; `1.5rem` from 40rem, `2rem` from 64rem, `3rem` from 80rem, `6rem` from 1920px                            |
|         | `--section-gap`              | `6rem`; `8rem` from 64rem (between home page sections)                                                           |
|         | `--card-padding`             | `1.5rem` (project cards on the home and projects pages)                                                          |
| Radius  | `--radius-card`              | `1rem` (post cards, project cards, profile photo)                                                                |
| Shadows | `--shadow-card`              | none (project cards)                                                                                             |
|         | `--shadow-raised`            | Tailwind `shadow-xl` (profile photo)                                                                             |
| Motion  | `--menu-duration`            | `200ms` (opening and closing the theme menu); `0ms` turns the animation off. Reduced motion always turns it off. |

A token set in `:root` without a media query replaces every responsive step of its default. Keep contrast sufficient and the focus outline (`--color-ring`) visible in both themes.

Fonts: put font files in `site/assets/fonts/`, declare them with `@font-face` in `site/theme.css` using `/fonts/...` URLs, then set `--font-sans` or `--font-heading`.

## Generators

```bash
pnpm theme:init              # create the starter home page, layout and theme
pnpm theme:generate home     # create site/components/HomePage.astro
pnpm theme:generate header footer post-card
pnpm theme:generate post archive tag
pnpm theme:diff              # compare your design files with the engine defaults
```

`theme:init` creates `site/components/HomePage.astro`, `site/layouts/Home.astro` and `site/theme.css`. `theme:generate` takes one or more of `home`, `header`, `footer`, `post-card`, `layout`, `styles`, `post`, `archive` and `tag`.

- Each command copies the current engine default and prints `created` or `exists … (kept)` for every file.
- An existing file is never changed, even if you edited it or it differs from the engine. There is no option to overwrite. To start a file again from the engine default, delete or rename it, then run the generator.
- Running a command again is safe and does nothing for files that exist.
- The commands work offline and run only when you call them, never during `pnpm dev`, `pnpm build` or `pnpm install`.

Exit codes and stable error codes:

| Exit | Code               | Meaning                                                      |
| ---- | ------------------ | ------------------------------------------------------------ |
| 0    | —                  | Every file was created or already existed.                   |
| 1    | `WRITE_FAILED`     | A directory or file could not be written; the path is named. |
| 2    | `UNKNOWN_TEMPLATE` | An unknown name; the message lists the valid names.          |
| 2    | `USAGE`            | A missing name, an unknown command or an extra argument.     |

## Updating the engine

1. Update with `pnpm engine:update` as described in [Updating Spaceship](updating.md). It never touches `site/`.
2. Generated files are your code from the moment they are created: an update does not change them. Run `pnpm theme:diff` to see how each of your design files differs from the new engine default, read the changelog, and carry over what you want by hand. `pnpm theme:diff home` limits the comparison to one file.
3. Files you never generated keep following the engine defaults automatically.
4. Import only the public modules listed in [Updating Spaceship](updating.md#keep-updates-easy) from your files, so that they keep working after an update.

Incompatible changes to the entry points, their props or the tokens are announced in the changelog.

## Verification

The automated checks cover the default design and personal replacements of every entry point:

- `tests/custom-design.test.ts` builds sites with personal files and checks the engine defaults, a full home page replacement with its data, component and layout replacements, theme loading order, SEO and the single search dialog.
- `tests/theme-generator.test.ts` runs the generator in temporary directories: an empty site, existing files preserved byte for byte, repeated runs, unknown names and write failures.
- `tests/e2e/theme.spec.ts` checks that the default components follow the design tokens.
