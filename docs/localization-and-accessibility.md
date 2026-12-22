# Localization and accessibility

Set `SITE.lang` in `site/config.ts` to the site's default locale, for example `en-US` or `ru-RU`. Posts and appearances inherit it when their frontmatter omits `lang`. An explicit post language takes precedence for its page, navigation, article controls, dates and reading time. Post URLs stay the same.

Built-in interface messages are in `src/lib/i18n.ts`. English and Russian are supported; other interface languages fall back to English. Personal content, site descriptions and third-party comment settings remain under the author's control. Translation messages contain their own placeholders and plural rules.

Dates use `Intl.DateTimeFormat`; date-only publication values are displayed in UTC so the calendar day does not depend on the build machine. Reading time uses 200 words per minute, treats whitespace-only content as empty, and formats numbers and Russian plural forms. Regional language tags such as `en-US` and `ru-RU` work with the language indicators.

RSS language metadata follows `SITE.lang`. Social preview dates and heading-anchor labels follow the post language. The `canonicalURL` frontmatter field sets the rendered canonical link and Open Graph URL; without it, the current page URL is used.

## Search

Search opens a named modal dialog and focuses its labeled input. Tab and Shift+Tab stay within the dialog. Arrow keys move between results, and Enter follows the focused result or the first match from the input. Composition keystrokes remain in the input. Matching ignores case and surrounding whitespace.

Escape, the close button and a click on the backdrop close the dialog and restore focus to its opener. Loading, empty results and request failures are shown as status messages. A failed or invalid index response offers a retry. Closing the dialog aborts its pending request.

## Motion and focus

The site observes `prefers-reduced-motion` for CSS animation, view transitions, the theme dropdown and table-of-contents scrolling. Interactive controls have a visible focus outline using the theme's ring color.

## Checks

```sh
pnpm test
pnpm check
pnpm lint
pnpm exec prettier --check .
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Node tests include isolated site builds to check rendered metadata and translations. Chromium tests cover search interaction and reduced motion. Browser tests block third-party network requests and use recorded local responses for failure cases. CI installs Chromium with its system dependencies before running the browser suite.

See [the individual design proposal](custom-design.md) for a planned way to preserve personal styling and components across engine updates.
