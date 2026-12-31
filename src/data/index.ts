import verbs from './verbs.json';
import conjugations from './conjugations.json';
import sentences from './sentences.json';
import rules from './rules.json';
import { displayRomaji } from '../romaji';
import type { Verb, ConjugationInfo, SentenceQuestion, ConjugationType } from '../types';

function isGroup(value: string): value is Verb['group'] {
  return ['Godan', 'Ichidan', 'Irregular'].includes(value);
}

function checkedType(value: string): ConjugationType {
  if (!Object.hasOwn(rules.Ichidan.forms, value)) {
    throw new Error('Unknown conjugation type: ' + value);
  }
  return value as ConjugationType;
}

export const VERBS: Verb[] = verbs.map(verb => {
  if (!isGroup(verb.group)) throw new Error('Unknown verb group: ' + verb.group);
  // The final う in a verb like 思う (omou) is a separate ending.
  const romaji = displayRomaji(verb.hiragana.slice(0, -1)) + displayRomaji(verb.hiragana.slice(-1));
  return { ...verb, group: verb.group, romaji };
});

export const CONJUGATION_INFOS: ConjugationInfo[] = conjugations.map(info => ({
  ...info, type: checkedType(info.type),
}));

export const SENTENCE_QUESTIONS: SentenceQuestion[] = sentences.map(sentence => ({
  ...sentence, conjugationType: checkedType(sentence.conjugationType),
}));
