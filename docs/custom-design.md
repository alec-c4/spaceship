# Individual design: proposed extension

Keep personal design in `site/`, alongside content and configuration, so an engine update can replace `src/` without overwriting the design. The paths below describe a proposal; the override API is not implemented in this change.

## First step: a personal theme

Add an optional `site/theme.css`, loaded after the engine's styles. Supply defaults in the engine and keep the current appearance when the file is absent. Existing sites should continue to build without adding files.

Document a small set of stable design tokens:

- Light and dark colors, focus rings and borders.
- Body and heading fonts, type scale and line height.
- Content width, page spacing and card spacing.
- Border radius and shadows.

The engine should consume these tokens rather than requiring a personal stylesheet to target Tailwind utility classes. Theme CSS should have an explicit cascade layer and documented precedence. Personal font files can live in `site/assets/`.

## Second step: personal components

Offer a small, explicit set of optional overrides, starting with `site/components/Header.astro`, `Footer.astro` and `PostCard.astro`. Resolve them at build time, with engine components as defaults. Only documented entry points participate in resolution.

Publish typed props for each entry point. A post card receives the post summary, resolved slug, locale and formatted reading time. Content loading, publication filtering and sorting remain in the engine. Personal components can include the existing search and theme controls.

Keep the document shell, metadata, canonical links, RSS, content schemas and routing in the engine. If a design needs a different article arrangement, introduce a presentation layout with named slots as a later, separately reviewed extension.

## Updating and verification

Treat `site/` as user-owned. Document override contracts and announce incompatible changes before a template update. Test the default design and a deliberately different example design against the same behavior checks:

- Both sites build with the same content and preserve post URLs and metadata.
- Search works with the keyboard and restores focus.
- English and Russian labels, long titles and narrow screens remain usable.
- Light and dark themes have visible focus and sufficient contrast.
- Reduced-motion preferences are respected.
- Engine updates preserve personal CSS, assets and components.

The recommended implementation starts with theme tokens and one personal stylesheet. Add component overrides once a concrete design demonstrates which structures need to change.
