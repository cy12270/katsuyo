import { Verb, ConjugationInfo } from './types';

export const CONJUGATION_INFOS: ConjugationInfo[] = [
  {
    type: 'polite_present',
    name: 'Polite Present',
    furigana: 'ます形',
    romajiLabel: 'Masu Form',
    jpDescription: 'Polite non-past statement format (~masu). Used to speak respectfully to strangers or acquaintances about current/future actions.',
    example: '行きます (ikimasu)'
  },
  {
    type: 'polite_past',
    name: 'Polite Past',
    furigana: 'ました形',
    romajiLabel: 'Mashita Form',
    jpDescription: 'Polite past statement format (~mashita). Used to tell respectfully what happened in the past.',
    example: '行きました (ikimashita)'
  },
  {
    type: 'plain_negative',
    name: 'Plain Negative',
    furigana: 'ない形',
    romajiLabel: 'Nai Form',
    jpDescription: 'Informal negative format (~nai). Used in casual speech or to link items as clauses (e.g., in "please don\'t...").',
    example: '行かない (ikanai)'
  },
  {
    type: 'te_form',
    name: 'Te-Form',
    furigana: 'て形',
    romajiLabel: 'Te Form',
    jpDescription: 'Conjunctive format (~te/de). Used to connect multiple verbs, make polite requests with ~kudasai, or describe actions in progress.',
    example: '行って (itte)'
  },
  {
    type: 'plain_past',
    name: 'Plain Past',
    furigana: 'た形',
    romajiLabel: 'Ta Form',
    jpDescription: 'Informal past format (~ta/da). Used in casual conversation or when creating descriptive clauses regarding history.',
    example: '行った (itta)'
  },
  {
    type: 'potential',
    name: 'Potential',
    furigana: '可能形',
    romajiLabel: 'Can Do',
    jpDescription: 'Expresses ability to perform an action. Represents "can write", "can eat", etc.',
    example: '行ける (ikeru)'
  },
  {
    type: 'volitional',
    name: 'Volitional',
    furigana: '意向形',
    romajiLabel: "Let's Do / Casual Will",
    jpDescription: 'Suggests a casual suggestion "let\'s do" or expresses personal resolution in casual form.',
    example: '行こう (ikō)'
  }
];

export const VERBS: Verb[] = [
  {
    id: 'kaku',
    kanji: '書く',
    hiragana: 'かく',
    romaji: 'kaku',
    meaning: 'to write',
    group: 'Godan'
  },
  {
    id: 'iku',
    kanji: '行く',
    hiragana: 'いく',
    romaji: 'iku',
    meaning: 'to go',
    group: 'Godan',
    notes: 'Irregular Te/Ta form shifts from standard -ku endings.'
  },
  {
    id: 'nomu',
    kanji: '飲む',
    hiragana: 'nomu',
    romaji: 'nomu',
    meaning: 'to drink',
    group: 'Godan'
  },
  {
    id: 'hanasu',
    kanji: '話す',
    hiragana: 'hanasu',
    romaji: 'hanasu',
    meaning: 'to speak/talk',
    group: 'Godan'
  },
  {
    id: 'matsu',
    kanji: '待つ',
    hiragana: 'matsu',
    romaji: 'matsu',
    meaning: 'to wait',
    group: 'Godan'
  },
  {
    id: 'oyogu',
    kanji: '泳ぐ',
    hiragana: 'oyogu',
    romaji: 'oyogu',
    meaning: 'to swim',
    group: 'Godan'
  },
  {
    id: 'asobu',
    kanji: '遊ぶ',
    hiragana: 'asobu',
    romaji: 'asobu',
    meaning: 'to play',
    group: 'Godan'
  },
  {
    id: 'kau',
    kanji: '買う',
    hiragana: 'かう',
    romaji: 'kau',
    meaning: 'to buy',
    group: 'Godan'
  },
  {
    id: 'kaeru',
    kanji: '帰る',
    hiragana: 'かえる',
    romaji: 'kaeru',
    meaning: 'to return home',
    group: 'Godan',
    notes: 'Often mistaken for an Ichidan (Ru) verb, but conjugates strictly as a Godan (U) verb.'
  },
  {
    id: 'shinu',
    kanji: '死ぬ',
    hiragana: 'しぬ',
    romaji: 'shinu',
    meaning: 'to die',
    group: 'Godan'
  },
  {
    id: 'taberu',
    kanji: '食べる',
    hiragana: 'たべる',
    romaji: 'taberu',
    meaning: 'to eat',
    group: 'Ichidan'
  },
  {
    id: 'miru',
    kanji: '見る',
    hiragana: 'みる',
    romaji: 'miru',
    meaning: 'to see/watch',
    group: 'Ichidan'
  },
  {
    id: 'akeru',
    kanji: '開ける',
    hiragana: 'あける',
    romaji: 'akeru',
    meaning: 'to open',
    group: 'Ichidan'
  },
  {
    id: 'okiru',
    kanji: '起きる',
    hiragana: 'おきる',
    romaji: 'okiru',
    meaning: 'to wake up/get up',
    group: 'Ichidan'
  },
  {
    id: 'suru',
    kanji: 'する',
    hiragana: 'する',
    romaji: 'suru',
    meaning: 'to do',
    group: 'Irregular'
  },
  {
    id: 'kuru',
    kanji: '来る',
    hiragana: 'くる',
    romaji: 'kuru',
    meaning: 'to come',
    group: 'Irregular'
  }
];
