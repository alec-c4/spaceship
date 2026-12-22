import { prefersReducedMotion } from 'svelte/motion';

/**
 * Reads a duration token such as --menu-duration from the page, so that a site theme can change
 * script-driven animations like CSS ones. Returns milliseconds, and 0 when motion is reduced.
 */
export function getDuration(token: string, fallback: number) {
  if (prefersReducedMotion.current) return 0;
  const value = getComputedStyle(document.documentElement).getPropertyValue(token).trim();
  const match = value.match(/^(\d*\.?\d+)(ms|s)$/);
  if (!match) return fallback;
  return Number(match[1]) * (match[2] === 's' ? 1000 : 1);
}
