import rss from '@astrojs/rss';
import { getLocale } from '@/lib/i18n';
import { SITE } from '@/config';
import type { APIContext } from 'astro';
import { getPosts, getPostUrl } from '@/lib/content';

export async function GET(context: APIContext) {
  const posts = await getPosts();

  return rss({
    title: SITE.title,
    description: SITE.desc,
    site: context.site || SITE.website,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.pubDate,
      description: post.data.description,
      link: `${getPostUrl(post)}/`,
      categories: post.data.tags,
    })),
    customData: `<language>${getLocale(SITE.lang)}</language>`,
  });
}
