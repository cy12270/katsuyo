import N5 from './data/grammar/N5.json';
import N4 from './data/grammar/N4.json';
import N3 from './data/grammar/N3.json';
import N2 from './data/grammar/N2.json';
import N1 from './data/grammar/N1.json';

const catalog = { N5, N4, N3, N2, N1 };
export type Level = keyof typeof catalog;
export const levels = Object.keys(catalog) as Level[];

export const topics = levels.flatMap(level =>
  catalog[level].map(({ formation, meaning, example, translation }) => {
    const [before, focus, after] = example.split(/[\[\]]/);
    return { level, formation, meaning, before, focus, after, translation };
  })
);
export type Topic = typeof topics[number];

export function shuffle<T>(items: readonly T[]) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function grammarQuiz(selection: Topic[]) {
  return shuffle(selection).slice(0, 10).map(topic => {
    const others = topics.filter(t => t.level === topic.level && t.meaning !== topic.meaning);
    const choices = shuffle([topic, ...shuffle(others).slice(0, 3)]);
    return { topic, choices };
  });
}
