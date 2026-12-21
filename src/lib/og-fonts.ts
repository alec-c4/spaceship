import { readFile } from 'node:fs/promises';

const fonts = Promise.all(
  ['latin', 'cyrillic'].map(async (subset) => ({
    name: `Inter ${subset}`,
    data: await readFile(
      new URL(import.meta.resolve(`@fontsource/inter/files/inter-${subset}-700-normal.woff`))
    ),
    weight: 700 as const,
    style: 'normal' as const,
  }))
);

export function loadOgFonts() {
  return fonts;
}
