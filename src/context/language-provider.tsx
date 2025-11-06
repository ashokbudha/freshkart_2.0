
'use client';

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import en from '@/locales/en.json';
import ne from '@/locales/ne.json';

type Locale = 'en' | 'ne';
type Translations = typeof en;

interface LanguageContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, values?: Record<string, string | number>) => string;
}

const translations: Record<Locale, Translations> = { en, ne };

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en');

  useEffect(() => {
    const storedLocale = localStorage.getItem('farm2mart-locale') as Locale | null;
    if (storedLocale && ['en', 'ne'].includes(storedLocale)) {
      setLocaleState(storedLocale);
    }
  }, []);
  
  const setLocale = (newLocale: Locale) => {
    localStorage.setItem('farm2mart-locale', newLocale);
    setLocaleState(newLocale);
  };
  
  const t = useCallback((key: string, values?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let result: any;
    
    // Primary locale lookup
    let primaryResult: any = translations[locale];
    for(const k of keys) {
      primaryResult = primaryResult?.[k];
      if (primaryResult === undefined) break;
    }
    result = primaryResult;
    
    // Fallback to English if key not found
    if(result === undefined) {
        let fallbackResult: any = translations.en;
        for(const fk of keys) {
            fallbackResult = fallbackResult?.[fk];
            if(fallbackResult === undefined) break;
        }
        result = fallbackResult;
    }

    if (typeof result !== 'string') {
        return key;
    }

    if (values) {
        Object.keys(values).forEach(valueKey => {
            result = result.replace(new RegExp(`\\{${valueKey}\\}`, 'g'), String(values[valueKey]));
        });
    }

    return result;
  }, [locale]);

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
