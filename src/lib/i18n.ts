// i18n — every user-facing string is a key resolved from content/locales/*.json.
// ms (Bahasa Melayu) is primary and the fallback for any missing key.
import ms from '../../content/locales/ms.json';
import en from '../../content/locales/en.json';
import zh from '../../content/locales/zh.json';
import ta from '../../content/locales/ta.json';

const locales: Record<string, any> = { ms, en, zh, ta };

export const LANGS = ['ms', 'en', 'zh', 'ta'] as const;
export type Lang = (typeof LANGS)[number];

export const LANG_NAMES: Record<Lang, string> = {
  ms: 'Bahasa Melayu',
  en: 'English',
  zh: '中文',
  ta: 'தமிழ்',
};

// dot-path lookup with ms fallback, then the raw key so nothing renders blank.
export function t(lang: string, key: string): string {
  const dig = (o: any) => key.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
  const v = dig(locales[lang]) ?? dig(locales.ms);
  return typeof v === 'string' ? v : key;
}

// Whole resource sub-tree (e.g. a resourceSet), ms-fallback per branch.
export function tree(lang: string, key: string): any {
  const dig = (o: any) => key.split('.').reduce((v, k) => (v == null ? v : v[k]), o);
  return dig(locales[lang]) ?? dig(locales.ms) ?? {};
}
