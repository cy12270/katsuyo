import { shuffle } from './shuffle';
import N5 from './data/grammar/N5.json';
import N4 from './data/grammar/N4.json';
import n5Names from './data/grammar/N5Units.json';
import n4Names from './data/grammar/N4Units.json';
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

type ExampleSource = { id: string; text: string; translation: string; romaji?: string; distractor?: string };

export function parseExample({ id, text, translation, romaji, distractor }: ExampleSource) {
  const [before, focus, after] = text.split(/[\[\]]/).map(parseJapanese);
  const segments = [...before, ...focus, ...after];
  const sentence = segments.map(s => s.base).join('');
  const kana = segments.map(s => s.reading ?? s.base).join('');
  return { id, before, focus, after, sentence, kana, translation, romaji, distractor,
    focusReading: focus.map(s => s.reading ?? s.base).join('') };
}

type LessonSource = Omit<typeof N5[number], 'examples' | 'unit' | 'mistake' | 'quizOnFormation'> & {
  examples: ExampleSource[];
  unit?: number;
  mistake?: string;
  quizOnFormation?: boolean;
};

export const topics = levels.flatMap(level =>
  catalog[level].map((t: LessonSource) => ({ ...t, level, examples: t.examples.map(parseExample) }))
);
export type Topic = typeof topics[number];
export type GrammarExample = Topic['examples'][number];

export const topicById = new Map(topics.map(t => [t.id, t]));
export const pairs = comparisons;

function buildUnits(level: Level, names: string[]) {
  return names.map((name, i) => ({
    level, number: i + 1, name, route: 'learn/' + level.toLowerCase() + '/' + (i + 1),
    lessons: topics.filter(t => t.level === level && t.unit === i + 1),
  }));
}

export const n5Units = buildUnits('N5', n5Names);
export const n4Units = buildUnits('N4', n4Names);

export function unitsFor(level: Level | 'All') {
  return level === 'N5' ? n5Units : level === 'N4' ? n4Units : [];
}

export function unitFor(topic: Topic) {
  return topic.unit ? unitsFor(topic.level)[topic.unit - 1] : undefined;
}

export type GrammarMode = 'meaning' | 'gap';

export function grammarQuiz(selection: Topic[], limit = 10, mode: GrammarMode = 'meaning') {
  return shuffle(selection).slice(0, limit).map(topic => {
    // A single て-form can both follow a spelling rule and link two actions.
    // Keep formation answers separate from answers about usage.
    const others = topics.filter(t => t.level === topic.level && t.id !== topic.id &&
      !!t.quizOnFormation === !!topic.quizOnFormation);
    // Include the contrast being studied even when starting from a single lesson.
    const related = topic.unit ? pairs.filter(p => p.ids.includes(topic.id)).flatMap(p => p.ids) : [];
    const contrasts = others.filter(t => related.includes(t.id));
    const pool = topic.unit ? others.filter(t => t.unit === topic.unit) : others;
    const candidates = new Set([...shuffle(contrasts).slice(0, 1), ...shuffle(pool)]);
    const choices = shuffle([topic, ...Array.from(candidates).slice(0, 3)]);
    const gap = mode === 'gap' ? topic.examples.find(e => e.distractor) : undefined;
    const example = gap ?? topic.examples[Math.floor(Math.random() * topic.examples.length)];
    const completions = gap?.distractor ? shuffle([gap.focusReading, gap.distractor]) : undefined;
    return { id: topic.id, topic, choices, example, completions };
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
