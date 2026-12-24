import { levels, type Level } from './grammar';

export const limits = [5, 10, 20, 50] as const;
export interface Preferences {
  level: Level;
  limit: typeof limits[number];
  largeText: boolean;
  keyboard: boolean;
}

export const defaults: Preferences = { level: 'N5', limit: 10, largeText: false, keyboard: false };
export const settingsKey = 'katsuyo.preferences.v1';

export function readSettings(raw: string | null): Preferences {
  if (!raw) return defaults;
  try {
    const value = JSON.parse(raw);
    return {
      level: levels.includes(value.level) ? value.level : defaults.level,
      limit: limits.includes(value.limit) ? value.limit : defaults.limit,
      largeText: value.largeText === true,
      keyboard: value.keyboard === true,
    };
  } catch {
    return defaults;
  }
}
