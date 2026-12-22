import EnginePostPage from '@/components/PostPage.astro';

// Only the file listed here can replace the engine post page.
const site = import.meta.glob<{ default: unknown }>(['/site/components/PostPage.astro'], {
  eager: true,
});

export const PostPage = (site['/site/components/PostPage.astro']?.default ??
  EnginePostPage) as typeof EnginePostPage;
