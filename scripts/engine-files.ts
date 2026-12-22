/**
 * Paths the engine owns. `pnpm engine:update` brings upstream changes to these paths only;
 * everything else, site/ above all, belongs to the site and is never touched.
 */
export const ENGINE_PATHS = [
  'src',
  'scripts',
  'tests',
  'docs',
  '.devcontainer',
  '.github/dependabot.yml',
  '.github/workflows/ci.yml',
  '.github/workflows/dependabot-automerge.yml',
  '.editorconfig',
  '.prettierignore',
  '.prettierrc',
  'CHANGELOG.md',
  'LICENSE',
  'astro.config.mjs',
  'eslint.config.js',
  'lefthook.yml',
  'mise.toml',
  'package.json',
  'playwright.config.ts',
  'pnpm-workspace.yaml',
  'svelte.config.js',
  'tsconfig.json',
];

/** Where a site records the engine version it runs (a release tag or a commit), the base of the next update. */
export const ENGINE_VERSION_FILE = 'site/engine.json';
