import type { ConjugationInfo, QuizQuestion, Verb } from './types';
import type { VerbPair } from './minimalPairs';
import { topics, type Topic, type n5Units, type pairs } from './grammar';
import { godanPatterns, meaning } from './verbPatterns';
import N5 from './data/zh-Hant/grammar/N5.json';
import N4 from './data/zh-Hant/grammar/N4.json';
import N3 from './data/zh-Hant/grammar/N3.json';
import N2 from './data/zh-Hant/grammar/N2.json';
import N1 from './data/zh-Hant/grammar/N1.json';
import n5Names from './data/zh-Hant/grammar/N5Units.json';
import n4Names from './data/zh-Hant/grammar/N4Units.json';
import tips from './data/zh-Hant/grammar/comparisons.json';
import verbs from './data/zh-Hant/verbs.json';
import forms from './data/zh-Hant/conjugations.json';
import sentences from './data/zh-Hant/sentences.json';
import pairNotes from './data/zh-Hant/minimalPairs.json';

type Unit = typeof n5Units[number];
type Comparison = typeof pairs[number];
type LessonText = Pick<Topic, 'formation' | 'meaning' | 'usage'> & {
  mistake?: string;
  examples: Record<string, string>;
};

// Only prose is translated. Both versions share the parsed Japanese, IDs and quiz rules.
const lessons: Record<string, LessonText> = { ...N5, ...N4, ...N3, ...N2, ...N1 };
const translated = new Map(topics.map(topic => {
  const text = lessons[topic.id];
  if (!text) return [topic.id, topic] as const;
  const examples = topic.examples.map(e => ({ ...e, translation: text.examples[e.id] ?? e.translation }));
  return [topic.id, { ...topic, ...text, examples }] as const;
}));

const verbText: Record<string, Pick<Verb, 'meaning' | 'pastMeaning' | 'notes'>> = verbs;
const comparisons: Record<string, string> = tips;
const translations: Record<string, string> = sentences;
const notes: Record<string, typeof pairNotes.kaeru> = pairNotes;

function chineseVerb(verb: Verb): Verb {
  return { ...verb, ...verbText[verb.id] };
}

// Use the actual kana from the answer so these steps follow the same rules as the engine.
function explain({ verb, conjugationType: type, correctKanji: answer, correctHiragana: kana }: QuizQuestion) {
  const name = forms[type].name;
  if (verb.id === 'kuru') {
    return '来る 的' + name + '是 ' + answer + '（' + kana + '）。「来」在這裡讀作 ' + kana[0] + '。';
  }
  if (verb.id === 'suru') {
    return type === 'potential' ? 'する 的可能形是 できる，表示「能做到」。'
      : 'する 是不規則動詞。變成' + name + '時，用 し 接 ' + kana.slice(1) + '，變成 ' + answer + '。';
  }
  const end = verb.hiragana.slice(-1);
  const suffix = kana.slice(verb.hiragana.length - 1);
  if (verb.group === 'Ichidan') {
    return '一段動詞去掉詞尾的 る，再接 ' + suffix + '。' + verb.kanji + ' → ' + answer + '。';
  }
  if (type === 'te_form' || type === 'plain_past') {
    if (verb.id === 'iku') return '行く 是例外。雖然以 く 結尾，這裡要用促音 っ，變成 ' + answer + '。';
    const endings = godanPatterns(type).get(suffix)!.join('、');
    return '以 ' + endings + ' 結尾的五段動詞，將詞尾換成 ' + suffix + '。' + verb.kanji + ' → ' + answer + '。';
  }
  const row = { polite_present: 'い', polite_past: 'い', plain_negative: 'あ', potential: 'え', volitional: 'お' }[type];
  return '五段動詞將詞尾的 ' + end + ' 改成「' + row + '段」的 ' + suffix[0] + '，再接 ' + suffix.slice(1) + '，變成 ' + answer + '。';
}

export const englishStudy = {
  topic: (topic: Topic) => topic,
  unitName: (unit: Unit) => unit.name,
  tip: (pair: Comparison) => pair.tip,
  verb: (verb: Verb) => verb,
  formInfo: (info: ConjugationInfo) => info,
  gloss: meaning,
  sentence: (q: QuizQuestion) => q.sentenceTranslation,
  explain: (q: QuizQuestion) => q.explanation,
  pair: (pair: VerbPair) => pair,
};

export const chineseStudy: typeof englishStudy = {
  topic: topic => translated.get(topic.id) ?? topic,
  unitName: unit => (unit.level === 'N5' ? n5Names : n4Names)[unit.number - 1] ?? unit.name,
  tip: pair => comparisons[pair.ids.join('/')] ?? pair.tip,
  verb: chineseVerb,
  formInfo: info => ({ ...info, ...forms[info.type] }),
  gloss: (verb, type) => {
    const { meaning: base, pastMeaning } = chineseVerb(verb);
    switch (type) {
      case 'polite_present': return base + '／會' + base;
      case 'polite_past':
      case 'plain_past': return pastMeaning;
      case 'plain_negative': return '不' + base;
      case 'te_form': return base + '，然後……';
      case 'potential': return '能' + base;
      case 'volitional': return verb.id === 'shinu' ? '打算死去' : '一起' + base + '吧';
    }
  },
  sentence: q => translations[q.id] ?? q.sentenceTranslation,
  explain,
  pair: pair => {
    const [a, b] = pair.verbs;
    const text = notes[a.id];
    if (!text) return pair;
    return {
      ...pair, verbs: [chineseVerb(a), chineseVerb(b)], hint: text.hint,
      translations: [text.examples[0], text.examples[1]],
    };
  },
};
