import { ConjugationType } from './types';

export interface SentenceQuestion {
  id: string;
  verbId: string;
  conjugationType: ConjugationType;
  preText: string;
  postText: string;
  translation: string;
  contextHint: string;
}

export const SENTENCE_QUESTIONS: SentenceQuestion[] = [
  {
    id: 's_iku_polite_present',
    verbId: 'iku',
    conjugationType: 'polite_present',
    preText: '私は明日、京都へ',
    postText: '。',
    translation: 'I will go to Kyoto tomorrow.',
    contextHint: 'to go (Polite Present)'
  },
  {
    id: 's_taberu_te_form',
    verbId: 'taberu',
    conjugationType: 'te_form',
    preText: '朝ご飯を',
    postText: 'から、学校へ行きます。',
    translation: 'After eating breakfast, I will go to school.',
    contextHint: 'to eat (Te-Form)'
  },
  {
    id: 's_nomu_polite_past',
    verbId: 'nomu',
    conjugationType: 'polite_past',
    preText: '昨日、喫茶店で美味しいコーヒーを',
    postText: '。',
    translation: 'Yesterday, I drank delicious coffee at a cafe.',
    contextHint: 'to drink (Polite Past)'
  },
  {
    id: 's_miru_potential',
    verbId: 'miru',
    conjugationType: 'potential',
    preText: 'ここから綺麗な富士山が',
    postText: '。',
    translation: 'You can see beautiful Mt. Fuji from here.',
    contextHint: 'to see (Potential)'
  },
  {
    id: 's_kuru_polite_present',
    verbId: 'kuru',
    conjugationType: 'polite_present',
    preText: '友達が私の家に',
    postText: '。',
    translation: 'My friend is coming to my house.',
    contextHint: 'to come (Polite Present)'
  },
  {
    id: 's_suru_volitional',
    verbId: 'suru',
    conjugationType: 'volitional',
    preText: '一緒に日本語を勉強',
    postText: '！',
    translation: "Let's study Japanese together!",
    contextHint: 'to do (Volitional / Let\'s do)'
  },
  {
    id: 's_hanasu_plain_negative',
    verbId: 'hanasu',
    conjugationType: 'plain_negative',
    preText: '彼は英語を全く',
    postText: '。',
    translation: 'He does not speak English at all.',
    contextHint: 'to speak (Plain Negative)'
  },
  {
    id: 's_kaeru_te_form',
    verbId: 'kaeru',
    conjugationType: 'te_form',
    preText: '早く家に',
    postText: '、宿題をします。',
    translation: 'I will return home early and do my homework.',
    contextHint: 'to return home (Te-Form)'
  },
  {
    id: 's_kaku_plain_past',
    verbId: 'kaku',
    conjugationType: 'plain_past',
    preText: '昨日、先生に手紙を',
    postText: '。',
    translation: 'Yesterday, I wrote a letter to the teacher.',
    contextHint: 'to write (Plain Past)'
  },
  {
    id: 's_akeru_te_form',
    verbId: 'akeru',
    conjugationType: 'te_form',
    preText: '窓を',
    postText: 'ください。',
    translation: 'Please open the window.',
    contextHint: 'to open (Te-Form)'
  },
  {
    id: 's_kau_polite_past',
    verbId: 'kau',
    conjugationType: 'polite_past',
    preText: '新しい靴を',
    postText: '。',
    translation: 'I bought new shoes.',
    contextHint: 'to buy (Polite Past)'
  },
  {
    id: 's_matsu_te_form',
    verbId: 'matsu',
    conjugationType: 'te_form',
    preText: '少々',
    postText: 'ください。',
    translation: 'Please wait a moment.',
    contextHint: 'to wait (Te-Form)'
  }
];
