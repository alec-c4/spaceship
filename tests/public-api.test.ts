import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { DESIGN_TEMPLATES } from '../src/design/templates.ts';

const project = path.resolve(import.meta.dirname, '..');

// Generated files belong to the site and are never updated, so they may only use modules whose
// names the engine keeps stable across updates.
const PUBLIC_MODULES = [
  /^@\/config$/,
  /^@\/design\/(components|helpers|post|types)$/,
  /^@\/components\/(Breadcrumbs|Comments|LanguageSelector|Search|SocialShare|TableOfContents|ThemeToggle)\.svelte$/,
  /^@\/site-assets\//,
  /^astro:/,
];

test('generated design files import only the public engine modules', async () => {
  for (const template of DESIGN_TEMPLATES) {
    const source = await readFile(path.join(project, template.source), 'utf8');
    for (const [, module] of source.matchAll(/^import[^'"]*['"]([^'"]+)['"]/gm)) {
      assert.ok(
        PUBLIC_MODULES.some((pattern) => pattern.test(module)),
        `${template.source} imports ${module}, which is not a public engine module`
      );
    }
  }
});
