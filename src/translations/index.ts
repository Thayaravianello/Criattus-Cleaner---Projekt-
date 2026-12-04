import { de } from './de';
import { pt } from './pt';

export const translations = {
  de,
  pt,
  // Fallbacks for other languages until they are translated
  en: de,
  es: de,
  it: de,
} as const;

export type Language = keyof typeof translations;
export type TranslationType = typeof de;

export function useTranslation(lang: string = 'de') {
  const t = translations[lang as Language] || translations.de;
  return { t, lang };
}
