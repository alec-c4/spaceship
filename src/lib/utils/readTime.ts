import { getLocale, getMessages } from '../i18n.ts';

export function getReadTime(content: string, lang: string = 'en-US'): string {
  const wordsPerMinute = 200;
  const noOfWords = content.match(/\S+/gu)?.length ?? 0;
  const minutes = noOfWords / wordsPerMinute;
  const readTime = Math.ceil(minutes);
  return getMessages(lang).readTime(readTime, getLocale(lang));
}
