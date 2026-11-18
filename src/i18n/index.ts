import { en } from './en';
import { es } from './es';
import type { Dict, Lang } from './types';

export const dicts: Record<Lang, Dict> = { en, es };
export const langs: Lang[] = ['en', 'es'];

export function t(lang: Lang): Dict {
  return dicts[lang];
}

/** Root path of each language version. */
export function homePath(lang: Lang): string {
  return lang === 'en' ? '/' : '/es/';
}

export function otherLang(lang: Lang): Lang {
  return lang === 'en' ? 'es' : 'en';
}

export type { Dict, Lang };
