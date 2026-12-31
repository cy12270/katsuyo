import type { Verb, ConjugationType } from './types';
import overrides from './data/overrides.json';
import rules from './data/rules.json';
import { displayRomaji } from './romaji';

interface ConjugatedForm {
  kanji: string;
  hiragana: string;
  romaji: string;
  explanation: string;
}

export function conjugate(verb: Verb, type: ConjugationType): ConjugatedForm {
  if (Object.hasOwn(overrides, verb.id)) {
    const form = overrides[verb.id as keyof typeof overrides][type];
    return { ...form, romaji: displayRomaji(form.hiragana) };
  }

  const key = verb.group === 'Ichidan' ? verb.group : verb.hiragana.slice(-1);
  if (verb.group === 'Irregular' || !Object.hasOwn(rules, key)) {
    throw new Error('Missing conjugation rules for ' + verb.id);
  }
  const { suffix, explanation } = rules[key as keyof typeof rules].forms[type];
  const stem = verb.kanji.slice(0, -1);
  const readingStem = verb.hiragana.slice(0, -1);
  return {
    kanji: stem + suffix,
    hiragana: readingStem + suffix,
    romaji: displayRomaji(readingStem) + displayRomaji(suffix),
    explanation: explanation.replaceAll('{verb}', verb.kanji).replaceAll('{stem}', stem),
  };
}
