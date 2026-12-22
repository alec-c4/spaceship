import EnginePostArchive from '@/components/PostArchive.astro';
import EngineTagArchive from '@/components/TagArchive.astro';

// Only the files listed here can replace the engine blog and tag pages.
const site = import.meta.glob<{ default: unknown }>(
  ['/site/components/PostArchive.astro', '/site/components/TagArchive.astro'],
  { eager: true }
);

export const PostArchive = (site['/site/components/PostArchive.astro']?.default ??
  EnginePostArchive) as typeof EnginePostArchive;
export const TagArchive = (site['/site/components/TagArchive.astro']?.default ??
  EngineTagArchive) as typeof EngineTagArchive;
