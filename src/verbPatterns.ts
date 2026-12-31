import rules from './data/rules.json';
import type { ConjugationType, Verb } from './types';

export const rows: Record<string, string> = {
  う: 'わいうえお', く: 'かきくけこ', ぐ: 'がぎぐげご', す: 'さしすせそ', つ: 'たちつてと',
  ぬ: 'なにぬねの', ぶ: 'ばびぶべぼ', む: 'まみむめも', る: 'らりるれろ',
};

export function meaning(verb: Verb, type: ConjugationType) {
  const base = verb.meaning.replace(/^to /, '').split('/')[0];
  switch (type) {
    case 'polite_present': return base + ' / will ' + base;
    case 'polite_past':
    case 'plain_past': return verb.pastMeaning;
    case 'plain_negative': return 'don’t ' + base;
    case 'te_form': return base + ' and…';
    case 'potential': return 'can ' + base;
    case 'volitional': return verb.id === 'shinu' ? 'intent to die' : 'let’s ' + base;
  }
}

export function godanPatterns(type: 'te_form' | 'plain_past') {
  const patterns = new Map<string, string[]>();
  for (const [ending, rule] of Object.entries(rules)) {
    if (ending === 'Ichidan') continue;
    const sound = rule.forms[type].suffix;
    patterns.set(sound, [...(patterns.get(sound) ?? []), ending]);
  }
  return patterns;
}
