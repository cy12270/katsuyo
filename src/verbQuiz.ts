import { generateDailyQuiz } from './srs';
import { VERBS, CONJUGATION_INFOS } from './verbsData';
import { SENTENCE_QUESTIONS } from './sentencesData';
import { conjugate } from './conjugationEngine';
import type { QuizQuestion } from './types';

export function verbQuiz(mode: 'standard' | 'sentence'): QuizQuestion[] {
  let questions: QuizQuestion[] = [];

  if (mode === 'standard') {
    const dailyItems = generateDailyQuiz(10);
    questions = dailyItems.map(({ verbId, type }, idx) => {
      const verb = VERBS.find(v => v.id === verbId)!;
      const conjInfo = CONJUGATION_INFOS.find(c => c.type === type)!;
      const correctAnswer = conjugate(verb, type);
      
      return {
        id: `q_${idx}`,
        verb,
        conjugationType: type,
        prompt: `Conjugate ${verb.kanji} (${verb.meaning}) to ${conjInfo.name} (${conjInfo.romajiLabel})`,
        correctKanji: correctAnswer.kanji,
        correctHiragana: correctAnswer.hiragana,
        correctRomaji: correctAnswer.romaji,
        explanation: correctAnswer.explanation,
        options: [],
        isSentenceMode: false
      };
    });
  } else {
    // Sentence Mode: shuffle SENTENCE_QUESTIONS and pick up to 10
    const shuffled = [...SENTENCE_QUESTIONS].sort(() => Math.random() - 0.5);
    const chosen = shuffled.slice(0, 10);
    questions = chosen.map((sq, idx) => {
      const verb = VERBS.find(v => v.id === sq.verbId)!;
      const conjInfo = CONJUGATION_INFOS.find(c => c.type === sq.conjugationType)!;
      const correctAnswer = conjugate(verb, sq.conjugationType);

      return {
        id: `sq_${idx}`,
        verb,
        conjugationType: sq.conjugationType,
        prompt: `Fill in the blank with the correct form of ${verb.kanji} (${sq.contextHint})`,
        correctKanji: correctAnswer.kanji,
        correctHiragana: correctAnswer.hiragana,
        correctRomaji: correctAnswer.romaji,
        explanation: `In this sentence, the verb "${verb.kanji}" (${verb.meaning}) is conjugated to the ${conjInfo.name} form ("${correctAnswer.kanji}").\nFull Sentence: ${sq.preText}${correctAnswer.kanji}${sq.postText}\nTranslation: ${sq.translation}`,
        options: [],
        isSentenceMode: true,
        sentencePreText: sq.preText,
        sentencePostText: sq.postText,
        sentenceTranslation: sq.translation
      };
    });
  }

  return questions;
}
