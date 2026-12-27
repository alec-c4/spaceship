# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.9.0] - 2026-12-27

### Added

- Projects can be startups as well as open source: `kind: 'startup'` puts a project in its own "Startups" section of the projects page, shown with headings when the site has both kinds. `archived: true` moves a closed project after the active ones and marks it "Closed" on its card and page, and an optional `period` shows when the project ran.

### Changed

- `pnpm engine:update` fetches the engine from the Spaceship repository itself and leaves no Spaceship branches, tags, remotes or fetch records in the site's repository, so the site's history shows only its own commits. Adding Spaceship as a remote and running `git fetch upstream --tags` is no longer needed; `--from` takes a fork or a local clone, and a new `SOURCE_UNREACHABLE` code reports a repository that cannot be read. Refs of an existing `upstream` remote still work.
- A site no longer receives the Spaceship changelog, and an update keeps the `name`, `version` and `private` fields of the site's `package.json`. A site has no releases of its own: its engine version is recorded in `site/engine.json`. A site can delete its copy of `CHANGELOG.md` and the `version` field.

### Fixed

- An update keeps the fields of the site's `package.json` in their order; fields that only the site has, such as `private`, no longer move to the end of the file.

## [1.8.0] - 2026-12-27

### Added

- A project page lists the posts about the project, beside it on wide screens and below its header on narrow ones, with the three latest shown and the rest behind "Show all". Posts name the project with `projects` in their frontmatter, and a name that matches no project stops the build.

### Fixed

- On narrow screens, post card tags broke in the middle and lined up like table columns; a tag that does not fit now moves to the next line whole.

## [1.7.1] - 2026-12-26

### Removed

- The Partytown integration and the `@astrojs/partytown` dependency: analytics was its only user.

### Fixed

- Google Analytics reported the first page you opened for every page after it: the site moves between pages without reloading, and the analytics script ran in a web worker that did not see the moves.
- `pnpm dev` loaded Google Analytics, so your own local visits were counted. Analytics now loads only in the built site.

## [1.7.0] - 2026-12-26

### Added

- Post pages and post cards show `updatedDate` next to the publication date.
- The sitemap gives each post its `<lastmod>`: the update date, or the publication date.

### Changed

- The latest posts on the home page and tag pages list recently updated posts first. The blog page, series and the RSS feed keep the publication order.
- The build stops if a post's `updatedDate` is earlier than its `pubDate`.

## [1.6.0] - 2026-12-23

### Added

- `redirects` in `site/config.ts` keeps old addresses working after a post or page moves.

### Changed

- CI checks every branch, and the browser tests run in Chrome, Firefox and WebKit.
- Minor and patch updates from Dependabot merge on their own once CI passes.
- `pnpm engine:update` also updates `.github/dependabot.yml` and the Dependabot auto-merge workflow.

### Fixed

- In Safari, closing the search did not return focus to the search button.

## [1.5.1] - 2026-12-22

### Fixed

- A design test failed on sites whose own posts kept the test tag out of the 20 most used tags.

## [1.5.0] - 2026-12-22

### Added

- `site/components/PostPage.astro`, `PostArchive.astro` and `TagArchive.astro` replace the post page, the blog page and tag pages. `pnpm theme:generate post archive tag` copies the engine defaults. Their props are `PostPageProps`, `PostArchiveProps` and `TagArchiveProps` from `@/design/types`; `@/design/post` and the post page controls in `@/components/` are public.

### Changed

- Dependabot proposes weekly updates, with minor and patch versions grouped; `actions/stale` 10 → 11.

### Fixed

- The footer ran the year into the author's name, as in `© 2026Astronaut`.
- Project pages asked to share a post instead of a project.
- Project cards on the projects page ignored the `--card-padding`, `--radius-card` and `--shadow-card` tokens.

### Security

- Updated `postcss-selector-parser` 7 to 7.2.1, which fixes quadratic selector parsing.

## [1.4.1] - 2026-12-22

### Fixed

- In Chrome, Escape only cleared a search field holding text; it now closes the search.
- The search field pushed the cancel button out of the search dialog on narrow screens with larger text or wider fonts.

## [1.4.0] - 2026-12-22

### Added

- **Individual design**: `site/components/HomePage.astro`, `site/layouts/Home.astro`, `site/components/Header.astro`, `Footer.astro`, `PostCard.astro` and `site/theme.css` replace the engine defaults when present. The starter site includes an editable home page, layout and theme.
- `pnpm theme:init` and `pnpm theme:generate <name>` copy engine defaults into `site/` without overwriting existing files.
- Design tokens for fonts, content width, spacing, card radius and shadows, used by the default components.
- **Engine updates**: `pnpm engine:update [<version>]` applies a newer engine to engine files only, with a three-way merge, merges `package.json` by key and never touches `site/`. `site/engine.json` records the engine version. See `docs/updating.md`.
- `pnpm theme:diff [<name>]` shows how your design files differ from the engine defaults.
- `@/mdx` offers engine components to MDX posts (`Mermaid`), and `@/design/helpers` offers helpers to design files; both keep their names across updates.
- The `--menu-duration` design token controls the theme menu animation.
- Posts with `updatedDate` publish `article:modified_time` and `dateModified`; post pages are described as articles.
- `ogImageColors` in `site/config.ts` sets the colors of the generated post images.
- **Localization**: English and Russian interface messages; navigation, articles, archives, the home page and supporting pages follow the language of each page, with localized dates and reading time.
- A test checks that every link inside the built site leads to an existing page and section.
- The demo content shows every engine feature: Markdown, MDX with Svelte and Mermaid, post options, a series, a translation, a draft, a scheduled post, and every kind of project and appearance.

### Changed

- **Site settings**: the engine owns the settings schema. `site/config.ts` needs only `author`, `title`, `desc` and `website`; every other setting has a default, invalid values stop the build with their names, and settings of your own are kept. Replace `export const SITE: SiteConfig = {…}` with `export const SITE = {…} satisfies SiteConfigInput` and remove your copy of the interface. The `base` setting is no longer used.
- The build stops when two posts share an address or two tags differ only in letter case, instead of dropping a page.
- Localized components require a language, and language links name their language instead of announcing a flag.
- **Dependencies**: Astro 6 → 7, `@astrojs/mdx` 5 → 8, `@astrojs/svelte` 8 → 9, Mermaid 11 → 13, satori 0.25 → 0.67, TypeScript 5 → 6, pnpm 10 → 12. Node.js 22.23.4 or later is required.
- The home page data is loaded in `src/pages/index.astro` and rendered by `HomePage`; the document shell moved to `src/layouts/Document.astro`.
- `PostCard` is now an Astro component (`src/components/PostCard.astro`).
- `satori-html` is no longer a dependency.

### Fixed

- Heading links and table of contents entries opened the home page instead of scrolling the post.
- Structured data image URLs had a doubled slash when `website` ended with a slash.
- The post `ogImage` field was ignored.
- Open Graph images showed `&amp;`, `&lt;` and `&gt;` for those characters in titles.
- `hero.enabled: false` did not hide the hero; only the first `{author}` in `site/hero.md` was replaced; an unreadable hero file was silently replaced by the default text.
- Pages contacted the analytics host even without analytics.
- Open Graph images showed boxes instead of Cyrillic text, and long titles could overflow the image.
- Canonical URLs set in a post were ignored in its metadata.
- Search: an accessible dialog with full keyboard navigation and focus handling, localized feedback, and a retry when the search index fails to load.
- Animations respect reduced motion, and keyboard focus is always visible.

### Security

- Patched a vulnerable transitive `parse5` dependency.

## [1.3.0] - 2026-03-17

### Changed

- **Astro 6 Upgrade**:
  - Upgraded Astro from v5 to v6.
  - Updated `@astrojs/mdx` v4 → v5, `@astrojs/svelte` v7 → v8.
  - Updated `@shikijs/transformers` v3 → v4, `satori` v0.19 → v0.25.
  - Fixed content collection schema compatibility with zod v4: `z.record(key, value)` now requires explicit key and value types.
  - Migrated `z` import in `content.config.ts` from `astro:content` to `zod` directly (deprecated in Astro v6).
  - Replaced deprecated `z.string().url()` with `z.url()` (zod v4 API).

### Maintenance

- Bumped svelte from 5.53.3 to 5.53.13.
- Updated GitHub Actions workflow for inactive issues.
- Bumped various dev dependencies: `@astrojs/check`, `@typescript-eslint/*`, `eslint`, `lefthook`, and others.

## [1.2.6] - 2026-02-08

### Changed

- **Optional Project Links**:
  - Updated `projects` schema to make the `link` field optional.
  - Projects marked as `directLink: true` but missing a URL now gracefully fallback to the internal detail page.
  - Prevents 404 errors by generating internal pages for all projects, even those intended for direct linking if the link is missing.

### Added

- **Type Safety**:
  - Integrated `astro check` into the `pnpm check` script to validate `.astro` files alongside Svelte components.

## [1.2.5] - 2026-02-06

### Added

- **Multi-language Post Support**:
  - Integrated cross-language linking for posts using the new `translatedPosts` frontmatter field.
  - Added `LanguageSelector` component to post pages for easy switching between translations.
  - Automatic language flags and labels for translated content.
  - Updated "How to Publish Posts" documentation with multi-language guide.
  - Added English and Russian demo posts to demonstrate cross-linking.

### Changed

- **Astro 6 Compatibility**:
  - Migrated content collection configuration to the new standard location: `src/content.config.ts`.
  - Removed legacy `src/content/config.ts` to adhere to Astro 6 strict mode requirements.
  - Verified removal of all deprecated content layer features (legacy `entry.slug`, etc.).

### Removed

- **Dependencies**: Removed unused `astro-og-canvas` package to reduce dependency footprint.

## [1.2.4] - 2026-02-01

### Added

- **Configurable Hero Section**:
  - Moved hero text to `site/hero.md` for easy editing.
  - Added markdown support for line breaks and formatting in the intro.
  - Preserved existing styling while allowing dynamic content.
- **Consolidated Assets**:
  - Merged `site/public` into `site/assets` to simplify project structure.
  - Updated configuration to use `site/assets` as the single source for static and processed assets.

## [1.2.3] - 2026-02-01

### Changed

- **Performance Optimizations**:
  - **Flattened Critical Path**: Inlined `@font-face` definitions to remove CSS-request chaining.
  - **Refactored Footer**: Converted from Svelte to Astro to eliminate unnecessary client-side hydration.
  - **Mitigated Forced Reflows**: Optimized theme synchronization to avoid redundant DOM writes during hydration.
  - **Resource Hints**: Added `preconnect` for Google Tag Manager and `swap` fallback for View Transitions.

### Fixed

- **Home Page Appearance Flags**: Added missing language indicators for the "Talks & Appearances" section on the index page.
- **Type Safety**: Fixed implicit `any` type in post filtering utility.

## [1.2.2] - 2026-02-01

### Added

- **Custom Post Slugs**:
  - Full support for `slug` field in frontmatter (e.g., `/posts/my-title`).
  - Automated fallback to date-slug format (`YYYY-MM-DD-filename`) if no slug is provided.
  - Updated all systems (RSS, Search, OG-images) to respect custom identifiers.
- **Expanded Global Language Support**:
  - Added support for 40+ global languages (PL, BE, KK, TR, AR, HI, JA, etc.).
  - Support for both `uk` and `ua` codes for Ukrainian language.

### Fixed

- **Home Page Appearance Flags**: Added missing language indicators for the "Talks & Appearances" section on the index page.

## [1.2.1] - 2026-02-01

### Added

- **Initial Multi-language Support**:
  - Added `lang` field to posts and appearances (defaults to `en`).
  - Visual color flags for non-English content in lists and pages.
  - Dynamic `html lang` and JSON-LD `inLanguage` metadata for SEO.
- **Google Tag Manager (GTM) Support**:
  - Native support for both `GTM-XXXX` and `G-XXXX` IDs.
  - Performance-optimized via Partytown (zero main-thread impact).
  - Included `<noscript>` fallback for maximum compatibility.
- **Premium 404 Page**: Custom, animated Error 404 page for better user retention.

### Changed

- **Architecture Reorganization**:
  - Assets moved from `public/` to `site/public/` for cleaner engine/content separation.
  - User media moved to `site/assets/` with a new `@/site-assets` alias.
- **SEO Optimization**: Replaced static `robots.txt` with a dynamic API endpoint.

### Fixed

- **Giscus Theme Hydration**: Fixed internal script injection warning in Comments component.
- **Content Hierarchy**: Standardized H1 usage across all templates for better search ranking.

## [1.2.0] - 2026-02-01

### Added

- **Draft Posts**:
  - Added `draft` field to posts schema (boolean, default: false).
  - Draft posts are visible only in development mode with prominent amber "DRAFT" badge.
  - Draft posts are completely hidden in production builds.
  - Visual indicators appear both in post lists (PostCard) and individual post pages.
- **Publication Date Filtering**:
  - Created `getPublishedPosts()` utility function for smart post filtering.
  - Posts with future publication dates are hidden in production, visible in development.
  - Allows scheduling posts by setting future `pubDate`.
  - Development mode shows all posts regardless of date or draft status for easy preview.

- **CTA (Call-to-Action) Blocks**:
  - Added customizable CTA block system for blog posts.
  - CTA content managed via `site/cta.md` markdown file.
  - Global toggle in `site/config.ts` with `cta.enabled` option.
  - Per-post control via `showCTA: false` frontmatter option.
  - Compact, visually appealing design with proper typography and spacing.

- **Comments System (Giscus)**:
  - Integrated Giscus for GitHub Discussions-powered comments.
  - Full configuration in `site/config.ts` with theme matching.
  - Per-post toggle via `showComments: false` frontmatter option.
  - Privacy-friendly, no tracking, uses GitHub authentication.

- **Homepage Configuration**:
  - Added `featuredPostsCount` option (controls featured posts display).
  - Added `latestPostsCount` option (controls latest posts display).
  - Configurable in `site/config.ts` for flexible homepage layouts.

- **Comprehensive Documentation**:
  - Created "How to Publish Posts in Spaceship" guide post.
  - Created "Configuring Spaceship" guide post.
  - Updated README.md with new features and quick start guide.
  - Added documentation links in README to in-app guides.

### Changed

- **Content Collections Schema**:
  - Added `draft: z.boolean().default(false)` to posts schema.
  - Added `showCTA: z.boolean().default(true)` to posts schema.
  - Added `showComments: z.boolean().default(true)` to posts schema.

- **Post Filtering**:
  - Replaced all `getCollection('posts')` calls with `getPublishedPosts()` for consistent filtering.
  - Updated RSS feed, search API, OG images, and all page templates.
  - Ensured draft and future posts never leak into production RSS or search indexes.

- **Visual Design**:
  - Added amber/yellow color scheme for draft indicators (accessible and distinct).
  - Enhanced post header layout to accommodate draft badge.
  - Improved list item styling in CTA blocks with proper bullet points.

### Fixed

- **Tailwind CSS v4 Compatibility**:
  - Removed `@apply` directives from CTABlock component (not supported in Tailwind v4).
  - Converted to vanilla CSS with proper responsive utilities.

- **CTA Block Styling**:
  - Made CTA blocks more compact by reducing font sizes, line heights, and spacing.
  - Fixed bullet points display in CTA lists with proper `list-style: disc` and padding.

## [1.1.3] - 2026-02-01

### Performance

- **Mobile Optimization (100/100)**: Resolved critical hydration bottlenecks on mobile devices.
  - Converted `Header` from Svelte to Astro to eliminate 40kB+ of hydration payload.
  - Removed `astro-loading-indicator` to fix a 31ms "Forced Reflow" penalty during initial paint.
  - Optimized hydration strategy for `ThemeToggle` and `Search` using `client:idle`.

### Changed

- **Accessibility**: Improved contrast ratios for project type badges ("Open Source", "Social") in dark mode to meet WCAG AAA standards.

## [1.1.2] - 2026-02-01

### Performance

- **Search Lazy Loading**: Refactored `SearchModal` to dynamically import the dialog component only upon interaction.
  - Reduces initial bundle size.
  - Eliminates critical request chaining for off-screen/hidden UI elements.
  - Restores Lighthouse Performance score to 100.

## [1.1.1] - 2026-02-01

### Fixed

- **Mermaid Diagrams**: Fixed styling issues in dark mode and resolved layout artifacts.
  - Ensured edge labels are visible and correctly styled in both themes.
  - Removed "phantom" labels (`L_D_F_0`) causing visual glitches.
  - Improved text contrast on colored nodes.

## [1.1.0] - 2026-01-31

### Added

- **Lighthouse 100/100/100/100**: Achieved perfect scores across Performance, Accessibility, Best Practices, and SEO.
- **Font Preloading**: Implemented critical font preloading for `Outfit` and `Inter Variable` to eliminate request chains and reduce LCP.
- **Responsive Images**: Optimized profile and hero images with multi-resolution scaling using Astro's `widths` and `sizes`.

### Changed

- **Accessibility Overhaul**:
  - Increased minimum font sizes to 12px (`text-xs`) across all navigational and metadata elements.
  - Hardened color contrast ratios to pass WCAG AAA (Zinc-900 for muted text).
  - Improved link descriptions for screen readers and SEO (e.g., "See all posts" instead of "See all").
- **Header Refinement**:
  - Redesigned header to gracefully handle long site titles without layout breakage.
  - Compacted navigation layout and gaps for better screen space efficiency.
  - Improved typography tracking for better legibility on high-resolution displays.

### Fixed

- **Open Graph (OG) Previews**: Fixed absolute URL generation for social sharing previews by correctly configuring the production domain.
- **Navigation Layout**: Resolved layout breakage on medium-sized screens (1024px) when using long site titles.

## [1.0.1] - 2026-01-31

### Security

- Fixed a security vulnerability in transitive dependency `lodash-es` by forcing version `4.17.23` via `pnpm.overrides`.

## [1.0.0] - 2026-01-31

### Changed

- **Astro 5 Content Layer**: Fully migrated to the new Content Layer API.
  - Linked posts and projects using `id` instead of `slug`.
  - Updated content rendering to use the new `render()` function from `astro:content`.
  - Corrected collection loader paths in `src/content/config.ts`.
- **Svelte 5 Reactivity**: Refactored components to use Svelte 5 runes (`$state`, `$props`, `$effect`).
  - Improved `SearchModal` focus logic and reactivity.
  - Simplified `Header` and `Search` component communication by removing redundant props.
- **Dependencies**: Upgraded core dependencies to latest versions:
  - `astro` to `^5.17.1`
  - `svelte` to `^5.49.1`
  - `svelte-check` to `^4.3.6`
  - `lefthook` to `^2.0.16`

### Fixed

- **Type Safety**: Resolved numerous TypeScript errors related to implicit `any` types in RSS and OG image generation.
- **Tooling**: Fixed `astro:loader` type resolution issues in `src/content/config.ts`.
- **Formatting**: Corrected style issues in `site/assets/site.webmanifest`.
- **Documentation**: Updated `README.md` with correct repository links.

### Added

- **Search Functionality**: Finalized the site-wide search indexing using Astro 5 Content Layer identifiers.
- **Pre-push Hooks**: Configured Lefthook to run linting and type-checking before every push.

---

[Unreleased]: https://github.com/alec-c4/spaceship/compare/v1.9.0...HEAD
[1.9.0]: https://github.com/alec-c4/spaceship/compare/v1.8.0...v1.9.0
[1.8.0]: https://github.com/alec-c4/spaceship/compare/v1.7.1...v1.8.0
[1.7.1]: https://github.com/alec-c4/spaceship/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/alec-c4/spaceship/compare/v1.6.0...v1.7.0
[1.6.0]: https://github.com/alec-c4/spaceship/compare/v1.5.1...v1.6.0
[1.5.1]: https://github.com/alec-c4/spaceship/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/alec-c4/spaceship/compare/v1.4.1...v1.5.0
[1.4.1]: https://github.com/alec-c4/spaceship/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/alec-c4/spaceship/compare/v1.3.0...v1.4.0
[1.3.0]: https://github.com/alec-c4/spaceship/compare/v1.2.6...v1.3.0
[1.2.6]: https://github.com/alec-c4/spaceship/compare/v1.2.5...v1.2.6
[1.2.5]: https://github.com/alec-c4/spaceship/compare/v1.2.4...v1.2.5
[1.2.4]: https://github.com/alec-c4/spaceship/compare/v1.2.3...v1.2.4
[1.2.3]: https://github.com/alec-c4/spaceship/compare/v1.2.2...v1.2.3
[1.2.2]: https://github.com/alec-c4/spaceship/compare/v1.2.1...v1.2.2
[1.2.1]: https://github.com/alec-c4/spaceship/compare/v1.2.0...v1.2.1
[1.2.0]: https://github.com/alec-c4/spaceship/compare/v1.1.3...v1.2.0
[1.1.0]: https://github.com/alec-c4/spaceship/compare/v1.0.1...v1.1.0
[1.0.1]: https://github.com/alec-c4/spaceship/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/alec-c4/spaceship/releases/tag/v1.0.0
