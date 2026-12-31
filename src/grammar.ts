import { shuffle } from './shuffle';
import N5 from './data/grammar/N5.json';
import N4 from './data/grammar/N4.json';
import N3 from './data/grammar/N3.json';
import N2 from './data/grammar/N2.json';
import N1 from './data/grammar/N1.json';
import comparisons from './data/grammar/comparisons.json';

const catalog = { N5, N4, N3, N2, N1 };
export type Level = keyof typeof catalog;
export const levels = Object.keys(catalog) as Level[];

export function parseJapanese(text: string) {
  return text.split(/(\p{Script=Han}+\{[ぁ-ゖー]+\})/u).filter(Boolean).map(part => {
    const [base, reading] = part.split('{');
    return { base, reading: reading?.slice(0, -1) };
  });
}

export function parseExample({ id, text, translation }: { id: string; text: string; translation: string }) {
  const [before, focus, after] = text.split(/[\[\]]/).map(parseJapanese);
  const segments = [...before, ...focus, ...after];
  const sentence = segments.map(s => s.base).join('');
  const kana = segments.map(s => s.reading ?? s.base).join('');
  return { id, before, focus, after, sentence, kana, translation };
}

export const topics = levels.flatMap(level =>
  catalog[level].map(t => ({ ...t, level, examples: t.examples.map(parseExample) }))
);
export type Topic = typeof topics[number];
export type GrammarExample = Topic['examples'][number];

export const topicById = new Map(topics.map(t => [t.id, t]));
export const pairs = comparisons;

export function grammarQuiz(selection: Topic[], limit = 10) {
  return shuffle(selection).slice(0, limit).map(topic => {
    const others = topics.filter(t => t.level === topic.level && t.id !== topic.id);
    const choices = shuffle([topic, ...shuffle(others).slice(0, 3)]);
    const example = topic.examples[Math.floor(Math.random() * topic.examples.length)];
    return { id: topic.id, topic, choices, example };
  });
}

export function readBookmarks(raw: string | null): string[] {
  try {
    const ids: unknown = JSON.parse(raw ?? '[]');
    if (Array.isArray(ids)) return [...new Set(ids.filter(id => topicById.has(id)))];
  } catch {
    // A damaged list should not prevent studying.
  }
  return [];
}
