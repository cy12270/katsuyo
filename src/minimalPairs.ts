import { VERBS } from './data';
import { displayRomaji } from './romaji';
import type { Verb } from './types';

// Keep the extra vocabulary local to this activity so it doesn't change quiz or review pools.
function pairVerb(id: string, kanji: string, hiragana: string, group: Verb['group'], meaning: string, pastMeaning: string): Verb {
  return { id, kanji, hiragana, group, meaning, pastMeaning, romaji: displayRomaji(hiragana) };
}

export interface VerbPair {
  verbs: [Verb, Verb];
  examples: [string, string];
  translations: [string, string];
  hint: string;
}

export const minimalPairs: VerbPair[] = [
  {
    verbs: [
      VERBS.find(v => v.id === 'kaeru')!,
      pairVerb('kaeru-change', '変える', 'かえる', 'Ichidan', 'to change', 'changed'),
    ],
    examples: ['家に帰る', '予定を変える'],
    translations: ['go home', 'change plans'],
    hint: '帰る drops after か. In 変える, the pitch rises on え and stays high through る.',
  },
  {
    verbs: [
      pairVerb('kiru-cut', '切る', 'きる', 'Godan', 'to cut', 'cut'),
      pairVerb('kiru-wear', '着る', 'きる', 'Ichidan', 'to put on', 'put on'),
    ],
    examples: ['紙を切る', 'シャツを着る'],
    translations: ['cut paper', 'put on a shirt'],
    hint: '切る starts high and 着る starts low. In the て-form, listen for the extra beat in 切って.',
  },
  {
    verbs: [
      pairVerb('neru-knead', '練る', 'ねる', 'Godan', 'to knead', 'kneaded'),
      pairVerb('neru-sleep', '寝る', 'ねる', 'Ichidan', 'to sleep', 'slept'),
    ],
    examples: ['生地を練る', '早く寝る'],
    translations: ['knead dough', 'go to bed early'],
    hint: '練る drops after ね. 寝る has no drop. Compare 練らない and 寝ない to hear the difference in endings.',
  },
  {
    verbs: [
      VERBS.find(v => v.id === 'kau')!,
      pairVerb('kau-keep', '飼う', 'かう', 'Godan', 'to keep a pet', 'kept a pet'),
    ],
    examples: ['本を買う', '犬を飼う'],
    translations: ['buy a book', 'keep a dog'],
    hint: 'Both verbs are Godan. Their pitch differs in the dictionary form but matches in かいます. Context tells you which one you heard.',
  },
  {
    verbs: [
      pairVerb('heru-decrease', '減る', 'へる', 'Godan', 'to decrease', 'decreased'),
      pairVerb('heru-pass', '経る', 'へる', 'Ichidan', 'to go through', 'went through'),
    ],
    examples: ['人口が減る', '試験を経る'],
    translations: ['the population falls', 'go through an exam'],
    hint: 'Here the Godan verb has no drop and the Ichidan verb drops after へ. Verb group alone cannot predict pitch.',
  },
  {
    verbs: [
      pairVerb('iru-need', '要る', 'いる', 'Godan', 'to need', 'needed'),
      pairVerb('iru-exist', '居る', 'いる', 'Ichidan', 'to be present', 'was present'),
    ],
    examples: ['時間が要る', '家に居る'],
    translations: ['need time', 'be at home'],
    hint: 'Both verbs sound the same in the dictionary form. Use context or an ending like いります versus います to tell them apart.',
  },
];
