import { generateDailyQuiz, getSRSKey } from './srs';
import { VERBS, SENTENCE_QUESTIONS, CONJUGATION_INFOS } from './data';
import { conjugate } from './conjugationEngine';
import type { QuizQuestion } from './types';
import { shuffle } from './shuffle';
import { toHiragana } from 'wanakana';

export type VerbMode = 'standard' | 'sentence' | 'review';

export function verbInput(text: string) {
  // The library displays long o as ō. Accept both kakō and kakou as かこう.
  return toHiragana(text.normalize().replace(/ō/gi, 'ou'), { IMEMode: true });
}

export function verbQuiz(mode: VerbMode, limit = 10): QuizQuestion[] {
  const items = mode === 'sentence'
    ? shuffle(SENTENCE_QUESTIONS).slice(0, limit)
    : generateDailyQuiz(limit, mode === 'review');

  return items.map(item => {
    const verb = VERBS.find(v => v.id === item.verbId)!;
    const sentence = 'conjugationType' in item ? item : undefined;
    const type = 'type' in item ? item.type : item.conjugationType;
    const form = CONJUGATION_INFOS.find(c => c.type === type)!;
    const answer = conjugate(verb, type);
    return {
      id: sentence?.id ?? getSRSKey(verb.id, type),
      verb,
      conjugationType: type,
      prompt: form.name,
      correctKanji: answer.kanji,
      correctHiragana: answer.hiragana,
      correctRomaji: answer.romaji,
      explanation: answer.explanation + ' ' + (sentence?.contextHint ?? form.jpDescription),
      options: [],
      isSentenceMode: !!sentence,
      sentencePreText: sentence?.preText,
      sentencePostText: sentence?.postText,
      sentenceTranslation: sentence?.translation,
    };
  });
}
