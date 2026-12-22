import EngineHeader from '@/components/Header.astro';
import EngineFooter from '@/components/Footer.astro';
import EnginePostCard from '@/components/PostCard.astro';

// Only the files listed here can replace engine components. A personal component receives the
// same props as the engine one it replaces.
const site = import.meta.glob<{ default: unknown }>(
  [
    '/site/components/Header.astro',
    '/site/components/Footer.astro',
    '/site/components/PostCard.astro',
  ],
  { eager: true }
);

export const Header = (site['/site/components/Header.astro']?.default ??
  EngineHeader) as typeof EngineHeader;
export const Footer = (site['/site/components/Footer.astro']?.default ??
  EngineFooter) as typeof EngineFooter;
export const PostCard = (site['/site/components/PostCard.astro']?.default ??
  EnginePostCard) as typeof EnginePostCard;
