import { getLocale } from '../i18n.ts';

export function formatDate(date: Date, lang: string = 'en-US') {
  return new Intl.DateTimeFormat(getLocale(lang), {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
