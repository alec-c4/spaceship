import EngineHomePage from '@/components/HomePage.astro';
import EngineHomeLayout from '@/layouts/Home.astro';

// Only the files listed here can replace the engine home page and its layout.
const site = import.meta.glob<{ default: unknown }>(
  ['/site/components/HomePage.astro', '/site/layouts/Home.astro'],
  { eager: true }
);

export const HomePage = (site['/site/components/HomePage.astro']?.default ??
  EngineHomePage) as typeof EngineHomePage;
export const HomeLayout = (site['/site/layouts/Home.astro']?.default ??
  EngineHomeLayout) as typeof EngineHomeLayout;
