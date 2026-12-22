import EngineHomePage from '@/components/HomePage.astro';

// Only the files listed here can replace the engine home page.
const site = import.meta.glob<{ default: unknown }>(['/site/components/HomePage.astro'], {
  eager: true,
});

export const HomePage = (site['/site/components/HomePage.astro']?.default ??
  EngineHomePage) as typeof EngineHomePage;
