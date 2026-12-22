// The site's own settings, checked and completed with the engine defaults. Import SITE from
// '@/config' everywhere; site/config.ts holds only the values a site chooses.
import { SITE as settings } from '../site/config';
import { parseSiteConfig } from './lib/site-config';

export const SITE = parseSiteConfig(settings);
export type { SiteConfig, SiteConfigInput } from './lib/site-config';
