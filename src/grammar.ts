import { shuffle } from './shuffle';
import N5 from './data/grammar/N5.json';
import N4 from './data/grammar/N4.json';
import N3 from './data/grammar/N3.json';
import N2 from './data/grammar/N2.json';
import N1 from './data/grammar/N1.json';

const catalog = { N5, N4, N3, N2, N1 };
export type Level = keyof typeof catalog;
export const levels = Object.keys(catalog) as Level[];

export const topics = levels.flatMap(level =>
  catalog[level].map(({ id, formation, meaning, example, translation }) => {
    const [before, focus, after] = example.split(/[\[\]]/);
    return { id, level, formation, meaning, before, focus, after, translation };
  })
);
export type Topic = typeof topics[number];

export function grammarQuiz(selection: Topic[], limit = 10) {
  return shuffle(selection).slice(0, limit).map(topic => {
    const others = topics.filter(t => t.level === topic.level && t.meaning !== topic.meaning);
    const choices = shuffle([topic, ...shuffle(others).slice(0, 3)]);
    return { id: topic.id, topic, choices };
  });
}
