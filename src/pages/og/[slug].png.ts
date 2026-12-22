import type { APIRoute } from 'astro';
import type { CollectionEntry } from 'astro:content';
import satori from 'satori';
import { getLocale, getMessages } from '@/lib/i18n';
import { loadOgFonts } from '@/lib/og-fonts';
import { getOgImageMarkup } from '@/lib/og-image';
import { Resvg } from '@resvg/resvg-js';
import { SITE } from '@/config';
import { getPublishedPosts, getPostSlug } from '@/lib/utils/posts';

export async function getStaticPaths() {
  const posts = await getPublishedPosts();
  return posts.map((post: CollectionEntry<'posts'>) => ({
    params: { slug: getPostSlug(post) },
    props: { post },
  }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post } = props;
  const messages = getMessages(post.data.lang || SITE.lang);

  const fonts = await loadOgFonts();
  const fontFamily = fonts.map((font) => `'${font.name}'`).join(', ');

  const markup = getOgImageMarkup({
    title: post.data.title,
    description: post.data.description || messages.postOn(SITE.title),
    website: SITE.website.replace(/^https?:\/\//, ''),
    date: post.data.pubDate.toLocaleDateString(getLocale(post.data.lang || SITE.lang), {
      dateStyle: 'long',
      timeZone: 'UTC',
    }),
    fontFamily,
    colors: SITE.ogImageColors,
  });

  const svg = await satori(markup, {
    width: 1200,
    height: 630,
    fonts,
  });

  const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: 1200 },
  });

  const png = resvg.render();

  return new Response(png.asPng() as any, {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
