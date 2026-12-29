import type { Verb, ConjugationType } from './types';
import overrides from './data/overrides.json';
import rules from './data/rules.json';

interface ConjugatedForm {
  kanji: string;
  hiragana: string;
  romaji: string;
  explanation: string;
}

export function conjugate(verb: Verb, type: ConjugationType): ConjugatedForm {
  if (Object.hasOwn(overrides, verb.id)) {
    return { ...overrides[verb.id as keyof typeof overrides][type] };
  }

  const key = verb.group === 'Ichidan' ? verb.group : verb.hiragana.slice(-1);
  if (verb.group === 'Irregular' || !Object.hasOwn(rules, key)) {
    throw new Error('Missing conjugation rules for ' + verb.id);
  }
  const { forms, romajiEnding } = rules[key as keyof typeof rules];
  const { suffix, romaji, explanation } = forms[type];
  const stem = verb.kanji.slice(0, -1);
  return {
    kanji: stem + suffix,
    hiragana: verb.hiragana.slice(0, -1) + suffix,
    romaji: verb.romaji.slice(0, -romajiEnding.length) + romaji,
    explanation: explanation.replaceAll('{verb}', verb.kanji).replaceAll('{stem}', stem),
  };
}
