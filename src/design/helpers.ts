// Helpers for the site's own design files. These names are kept stable across engine updates;
// other modules in src/ may change. This module never loads the site's own components, so a
// personal Header or Footer can import it without an import cycle.
export { getLocale, getMessages } from '@/lib/i18n';
export { formatDate } from '@/lib/utils/date';
export { getLangFlag, getLanguageName } from '@/lib/utils/lang';
export { getReadTime } from '@/lib/utils/readTime';
