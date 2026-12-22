import { isDeepStrictEqual } from 'node:util';

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

function isObject(value: Json | undefined): value is { [key: string]: Json } {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Three-way merge of JSON values by key: a value changed only by the site keeps the site's value,
 * a value changed only upstream takes the upstream value. When both changed a value differently,
 * the upstream value wins and its path is reported as a conflict.
 */
export function mergeJson(
  base: Json | undefined,
  ours: Json | undefined,
  theirs: Json | undefined,
  conflicts: string[] = [],
  path = ''
): Json | undefined {
  if (isDeepStrictEqual(ours, theirs) || isDeepStrictEqual(ours, base)) return theirs;
  if (isDeepStrictEqual(theirs, base)) return ours;
  if (isObject(ours) && isObject(theirs)) {
    const baseObject = isObject(base) ? base : {};
    const merged: { [key: string]: Json } = {};
    for (const key of new Set([...Object.keys(theirs), ...Object.keys(ours)])) {
      const value = mergeJson(baseObject[key], ours[key], theirs[key], conflicts, `${path}${key}.`);
      if (value !== undefined) merged[key] = value;
    }
    return merged;
  }
  conflicts.push(path.slice(0, -1));
  return theirs;
}
