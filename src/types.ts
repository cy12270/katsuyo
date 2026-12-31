export interface Verb {
  id: string; // e.g. "iku", "taberu"
  kanji: string; // e.g. 行く, 食べる
  hiragana: string; // e.g. いく, たべる
  romaji: string; // e.g. iku, taberu
  meaning: string;
  pastMeaning: string;
  group: 'Godan' | 'Ichidan' | 'Irregular'; // Godan (U-verb), Ichidan (Ru-verb), or Irregular
  notes?: string; // e.g. "Special Godan (irregular Te/Ta)"
}

export type ConjugationType =
  | 'polite_present'
  | 'polite_past'
  | 'plain_negative'
  | 'te_form'
  | 'plain_past'
  | 'potential'
  | 'volitional';

export interface ConjugationInfo {
  type: ConjugationType;
  name: string; // e.g. "Polite Present"
  furigana: string; // e.g. ます形
  romajiLabel: string; // e.g. Masu Form
  jpDescription: string; // e.g. Polite non-past statement format (~masu).
  example: string; // Japanese sentence with the conjugated verb in brackets
  translation: string;
}

export interface SRSData {
  verbId: string;
  conjugationType: ConjugationType;
  interval: number; // interval in days
  easeFactor: number; // starting factor (e.g. 2.5)
  repetitions: number;
  nextReviewDate: string; // ISO date string
  level: number; // SRS level (0 to 6)
  lastReviewed: string | null;
}

export interface QuizQuestion {
  id: string;
  verb: Verb;
  conjugationType: ConjugationType;
  prompt: string; // e.g. "Conjugate 食べる (to eat) to Polite Present (Masu Form)"
  correctKanji: string;
  correctHiragana: string;
  correctRomaji: string;
  explanation: string;
  options: {
    kanji: string;
    hiragana: string;
    romaji: string;
  }[];
  isSentenceMode?: boolean;
  sentencePreText?: string;
  sentencePostText?: string;
  sentenceTranslation?: string;
}

export interface UserProgress {
  streak: number;
  lastActiveDate: string | null;
  totalAnswered: number;
  totalCorrect: number;
}

export interface SentenceQuestion {
  id: string;
  verbId: string;
  conjugationType: ConjugationType;
  preText: string;
  postText: string;
  translation: string;
  contextHint: string;
}
