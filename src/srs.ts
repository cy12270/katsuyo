import { shuffle } from './shuffle';
import { SRSData, UserProgress, ConjugationType } from './types';
import { VERBS, CONJUGATION_INFOS } from './data';

const SRS_KEY = 'jp_conjugation_srs_data';
const PROGRESS_KEY = 'jp_conjugation_progress';

export function loadSRSData(): Record<string, SRSData> {
  const data = localStorage.getItem(SRS_KEY);
  return data ? JSON.parse(data) : {};
}

export function saveSRSData(data: Record<string, SRSData>) {
  localStorage.setItem(SRS_KEY, JSON.stringify(data));
}

export function loadProgress(): UserProgress {
  const data = localStorage.getItem(PROGRESS_KEY);
  if (data) {
    const progress = JSON.parse(data);
    
    // Check streak
    const now = new Date();
    if (progress.lastActiveDate) {
      const lastActive = new Date(progress.lastActiveDate);
      const diffTime = Math.abs(now.getTime() - lastActive.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      
      if (diffDays > 2) { // Reset streak if more than 48 hours passed (generous 1 day gap)
        progress.streak = 0;
      } else if (diffDays >= 1 && now.getDate() !== lastActive.getDate()) {
        // Increment streak if it's a new day! Note: this should be updated on actual quiz completion.
      }
    }
    return progress;
  }
  return {
    streak: 0,
    lastActiveDate: null,
    totalAnswered: 0,
    totalCorrect: 0
  };
}

export function saveProgress(progress: UserProgress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

// Generate the unique key for tracking
export function getSRSKey(verbId: string, conjugationType: ConjugationType): string {
  return `${verbId}_${conjugationType}`;
}

export function updateSRSProgress(verbId: string, conjugationType: ConjugationType, isCorrect: boolean) {
  const srsMap = loadSRSData();
  const key = getSRSKey(verbId, conjugationType);
  let srsItem = srsMap[key];

  if (!srsItem) {
    srsItem = {
      verbId,
      conjugationType,
      interval: 1,
      easeFactor: 2.5,
      repetitions: 0,
      nextReviewDate: new Date().toISOString(),
      level: 0,
      lastReviewed: null
    };
  }

  // SM-2 Algorithm approximation
  if (isCorrect) {
    if (srsItem.repetitions === 0) {
      srsItem.interval = 1;
    } else if (srsItem.repetitions === 1) {
      srsItem.interval = 6;
    } else {
      srsItem.interval = Math.round(srsItem.interval * srsItem.easeFactor);
    }
    srsItem.repetitions += 1;
    srsItem.level = Math.min(srsItem.level + 1, 6);
    srsItem.easeFactor = srsItem.easeFactor + 0.1;
  } else {
    srsItem.repetitions = 0;
    srsItem.interval = 1;
    srsItem.level = Math.max(0, srsItem.level - 1);
    srsItem.easeFactor = Math.max(1.3, srsItem.easeFactor - 0.2);
  }

  const nextDate = new Date();
  nextDate.setDate(nextDate.getDate() + srsItem.interval);
  
  srsItem.nextReviewDate = nextDate.toISOString();
  srsItem.lastReviewed = new Date().toISOString();

  srsMap[key] = srsItem;
  saveSRSData(srsMap);
}

const combinations = VERBS.flatMap(verb =>
  CONJUGATION_INFOS.map(({ type }) => ({ verbId: verb.id, type }))
);

export function reviewPool(data = loadSRSData(), now = new Date()) {
  const due: typeof combinations = [];
  const unseen: typeof combinations = [];
  for (const item of combinations) {
    const record = data[getSRSKey(item.verbId, item.type)];
    if (!record) unseen.push(item);
    else if (new Date(record.nextReviewDate) <= now) due.push(item);
  }
  return { due, unseen, total: combinations.length };
}

export function generateDailyQuiz(limit = 10, dueOnly = false) {
  const { due, unseen } = reviewPool();
  return [...shuffle(due), ...(dueOnly ? [] : shuffle(unseen))].slice(0, limit);
}

export function completeSession(progress: UserProgress, scores: boolean[], now = new Date()): UserProgress {
  const last = progress.lastActiveDate && new Date(progress.lastActiveDate);
  const sameDay = last && last.toDateString() === now.toDateString();
  return {
    lastActiveDate: now.toISOString(),
    streak: sameDay ? progress.streak : progress.streak + 1,
    totalAnswered: progress.totalAnswered + scores.length,
    totalCorrect: progress.totalCorrect + scores.filter(Boolean).length,
  };
}
