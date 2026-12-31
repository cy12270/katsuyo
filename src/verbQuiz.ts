import { generateDailyQuiz, getSRSKey } from './srs';
import { VERBS, SENTENCE_QUESTIONS, CONJUGATION_INFOS } from './data';
import { conjugate } from './conjugationEngine';
import type { ConjugationType, QuizQuestion } from './types';
import { shuffle } from './shuffle';

export type VerbMode = 'standard' | 'sentence' | 'review' | { form: ConjugationType };

export function verbQuiz(mode: VerbMode, limit = 10): QuizQuestion[] {
  // A learner can revisit the diagram's form even when no daily reviews are due.
  const items = typeof mode === 'object'
    ? shuffle(VERBS).slice(0, limit).map(verb => ({ verbId: verb.id, type: mode.form }))
    : mode === 'sentence'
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
      prompt: sentence?.contextHint ?? form.name,
      correctKanji: answer.kanji,
      correctHiragana: answer.hiragana,
      correctRomaji: answer.romaji,
      explanation: answer.explanation,
      options: [],
      isSentenceMode: !!sentence,
      sentencePreText: sentence?.preText,
      sentencePostText: sentence?.postText,
      sentenceTranslation: sentence?.translation,
    };
  });
}
