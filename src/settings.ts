import type { Locale } from './i18n';
import { levels, type Level } from './grammar';

export const limits = [5, 10, 20, 50] as const;
export interface Preferences {
  locale: Locale;
  level: Level;
  limit: typeof limits[number];
  largeText: boolean;
  keyboard: boolean;
  furigana: boolean;
}

export const defaults: Preferences = { locale: 'en', level: 'N5', limit: 10, largeText: false, keyboard: false, furigana: false };
export const settingsKey = 'katsuyo.preferences.v1';

export function readSettings(raw: string | null): Preferences {
  if (!raw) return defaults;
  try {
    const value = JSON.parse(raw);
    return {
      locale: value.locale === 'zh-Hant' ? value.locale : defaults.locale,
      level: levels.includes(value.level) ? value.level : defaults.level,
      limit: limits.includes(value.limit) ? value.limit : defaults.limit,
      largeText: value.largeText === true,
      keyboard: value.keyboard === true,
      furigana: value.furigana === true,
    };
  } catch {
    return defaults;
  }
}
