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
  });
  const drawn = texts(markup);
  assert.ok(drawn.includes('Generics: Array<T> & Map<K, V>'), drawn.join(' | '));
  assert.ok(drawn.includes('Rock & Roll, "quotes" and l’apostrophe'), drawn.join(' | '));
});
