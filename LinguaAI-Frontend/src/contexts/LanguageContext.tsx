import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Language } from '../types/learning';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  getLanguageLabel: () => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('chinese');

  const getLanguageLabel = () => {
    return language === 'chinese' ? 'Chinese (HSK 1)' : 'Japanese (JLPT N3/N2)';
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, getLanguageLabel }}>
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
