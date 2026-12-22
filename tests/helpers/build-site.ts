import { cp, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { execFile } from 'node:child_process';
import type { TestContext } from 'node:test';

const exec = promisify(execFile);
const project = path.resolve(import.meta.dirname, '../..');

/** Fixture files to add (string) or remove (null), relative to the project root. */
export type FixtureFiles = Record<string, string | null>;

export async function buildSite(
  t: TestContext,
  post: string,
  lang?: string,
  files: FixtureFiles = {}
) {
  const fixture = await mkdtemp(path.join(tmpdir(), 'spaceship-site-'));
  t.after(() => rm(fixture, { recursive: true, force: true }));
  for (const name of [
    'src',
    'site',
    'astro.config.mjs',
    'svelte.config.js',
    'tsconfig.json',
    'package.json',
  ]) {
    await cp(path.join(project, name), path.join(fixture, name), { recursive: true });
  }
  await symlink(path.join(project, 'node_modules'), path.join(fixture, 'node_modules'), 'dir');
  const configPath = path.join(fixture, 'astro.config.mjs');
  await writeFile(
    configPath,
    (await readFile(configPath, 'utf8'))
      .replace('defineConfig({', "defineConfig({ cacheDir: './.cache/astro',")
      .replace('vite: {', "vite: { cacheDir: './.cache/vite',")
      .replace('resolve: {', 'resolve: { preserveSymlinks: true,')
  );
  if (lang) {
    const siteConfig = path.join(fixture, 'site/config.ts');
    await writeFile(
      siteConfig,
      (await readFile(siteConfig, 'utf8')).replace(/lang: '[^']*'/, `lang: '${lang}'`)
    );
  }
  await writeFile(path.join(fixture, 'site/content/posts/canonical-regression.md'), post);
  for (const [name, content] of Object.entries(files)) {
    const file = path.join(fixture, name);
    if (content === null) {
      await rm(file, { recursive: true, force: true });
    } else {
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, content);
    }
  }
  await exec(process.execPath, [path.join(project, 'node_modules/astro/bin/astro.mjs'), 'build'], {
    cwd: fixture,
    maxBuffer: 4 * 1024 * 1024,
  });
  return fixture;
}
