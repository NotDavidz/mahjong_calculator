import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { load, save } from '@/lib/storage';
import { TRANSLATIONS, type Locale, type Translation } from './translations';

type LocaleValue = {
  locale: Locale;
  t: Translation;
  /** The button that switches language names the other one. */
  langLabel: string;
  onToggleLang: () => void;
};

const LocaleContext = createContext<LocaleValue | null>(null);

export const LocaleProvider = ({ children }: { children: ReactNode }) => {
  // The web page is pre-rendered in English, so the saved choice is applied afterwards.
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => {
    if (load('locale') === 'zh') setLocale('zh');
  }, []);

  const onToggleLang = () => {
    const next = locale === 'en' ? 'zh' : 'en';
    setLocale(next);
    save('locale', next);
  };

  return (
    <LocaleContext value={{
      locale,
      t: TRANSLATIONS[locale],
      langLabel: locale === 'en' ? '中文' : 'EN',
      onToggleLang,
    }}>
      {children}
    </LocaleContext>
  );
};

export const useLocale = (): LocaleValue => {
  const value = useContext(LocaleContext);
  if (!value) throw new Error('useLocale needs a LocaleProvider above it');
  return value;
};
