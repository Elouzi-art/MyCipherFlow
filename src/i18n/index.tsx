import {createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode} from 'react';
import {en, fr, type MessageKey} from './messages';

export type Lang = 'en' | 'fr';
export type {MessageKey};

const STORAGE_KEY = 'cipherflow_lang';
const DICTIONARIES: Record<Lang, Record<MessageKey, string>> = {en, fr};

type Vars = Record<string, string | number>;

/** Replaces {name} placeholders. */
export function format(template: string, vars?: Vars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) => (name in vars ? String(vars[name]) : match));
}

/** Saved choice, else the browser language (French for any fr-* locale), else English. */
export function detectLang(): Lang {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'fr') return saved;
  } catch {
    // Storage unavailable
  }
  return typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function translate(lang: Lang, key: MessageKey, vars?: Vars): string {
  return format(DICTIONARIES[lang][key] ?? en[key], vars);
}

/** Plural: uses "<key>.one" for 0 and 1 in French, 1 in English, else "<key>.other". */
export function translatePlural(lang: Lang, key: string, count: number, vars?: Vars): string {
  const one = lang === 'fr' ? count <= 1 : count === 1;
  return translate(lang, `${key}.${one ? 'one' : 'other'}` as MessageKey, {count, ...vars});
}

interface I18nValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: MessageKey, vars?: Vars) => string;
  tp: (key: string, count: number, vars?: Vars) => string;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({children}: {children: ReactNode}) {
  const [lang, setLangState] = useState<Lang>(detectLang);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage unavailable: the choice lasts for this visit only
    }
  }, []);

  const value = useMemo<I18nValue>(
    () => ({
      lang,
      setLang,
      t: (key, vars) => translate(lang, key, vars),
      tp: (key, count, vars) => translatePlural(lang, key, count, vars),
    }),
    [lang, setLang],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside <I18nProvider>');
  return value;
}
