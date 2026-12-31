import { createContext, useContext } from 'react';
import { english, chinese } from './messages';

export type Locale = 'en' | 'zh-Hant';
export const Language = createContext<Locale>('en');

export function textFor(locale: Locale): typeof english {
  return locale === 'zh-Hant' ? chinese : english;
}

export function useText() {
  return textFor(useContext(Language));
}
