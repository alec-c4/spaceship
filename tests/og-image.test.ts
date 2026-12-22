import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getOgImageMarkup } from '../src/lib/og-image.ts';

function texts(node: unknown): string[] {
  if (typeof node === 'string') return [node.trim()].filter(Boolean);
  if (Array.isArray(node)) return node.flatMap(texts);
  if (node && typeof node === 'object' && 'props' in node) {
    return texts((node as { props: { children?: unknown } }).props.children);
  }
  return [];
}

test('draws titles and descriptions with special characters as written', () => {
  const markup = getOgImageMarkup({
    title: 'Generics: Array<T> & Map<K, V>',
    description: 'Rock & Roll, "quotes" and l’apostrophe',
    website: 'example.test',
    date: '1 January 2020',
    fontFamily: "'Inter'",
    colors: { background: '#000', title: ['#111', '#222'], text: '#333', muted: '#444' },
  });
  const drawn = texts(markup);
  assert.ok(drawn.includes('Generics: Array<T> & Map<K, V>'), drawn.join(' | '));
  assert.ok(drawn.includes('Rock & Roll, "quotes" and l’apostrophe'), drawn.join(' | '));
});

test('draws the image in the colors of the site settings', () => {
  const markup = getOgImageMarkup({
    title: 'Title',
    description: 'Description',
    website: 'example.test',
    date: '1 January 2020',
    fontFamily: "'Inter'",
    colors: {
      background: '#101010',
      title: ['#ff0000', '#00ff00'],
      text: '#aaaaaa',
      muted: '#777777',
    },
  });
  const styles = JSON.stringify(markup);
  for (const color of ['#101010', '#ff0000', '#00ff00', '#aaaaaa', '#777777']) {
    assert.ok(styles.includes(color), color);
  }
});
