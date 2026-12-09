import pl from './pl.json';
import en from './en.json';

export const languages = {
  pl: 'Polski',
  en: 'English',
};

export const defaultLang = 'pl';

const translations = { pl, en } as const;

export type Lang = keyof typeof translations;

export function useTranslations(lang: Lang) {
  return function t(key: keyof typeof pl): string {
    return translations[lang][key] || translations[defaultLang][key] || key;
  };
}

export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${cleanPath}`;
}
