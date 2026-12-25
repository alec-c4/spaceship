import { readFile } from 'node:fs/promises';
import path from 'node:path';

const ARTICLE_TIME = /<meta property="article:(modified|published)_time" content="([^"]+)"/g;

/**
 * The date a built page last changed, from the article times its head carries: the update
 * date, or the publication date of a post never updated. Pages without them have none.
 */
export async function getPageLastChange(outDir: string, url: string) {
  const file = path.join(outDir, decodeURIComponent(new URL(url).pathname), 'index.html');
  let html: string;
  try {
    html = await readFile(file, 'utf8');
  } catch (error) {
    // Redirects and files such as rss.xml have no page of their own.
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
    throw error;
  }
  const times = Object.fromEntries([...html.matchAll(ARTICLE_TIME)].map((m) => [m[1], m[2]]));
  const time = times.modified ?? times.published;
  return time ? new Date(time) : undefined;
}
