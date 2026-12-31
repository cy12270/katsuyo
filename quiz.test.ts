import { completeSession, reviewPool, getSRSKey } from './src/srs';
import { defaults, readSettings } from './src/settings';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Quiz } from './src/Quiz';
import { Learn } from './src/GrammarStudy';
import { Furigana, Note } from './src/GrammarNote';
import assert from 'node:assert/strict';
import test from 'node:test';
import { grammarQuiz, topics, levels, pairs, topicById, readBookmarks } from './src/grammar';
import { verbQuiz } from './src/verbQuiz';
import { VERBS, SENTENCE_QUESTIONS, CONJUGATION_INFOS } from './src/data';
import { conjugate } from './src/conjugationEngine';
import { displayRomaji, keyboardRomaji, matchesAnswer, quizInput } from './src/romaji';

// Simulate a new learner for every quiz generator, including isolated test runs.
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => null, setItem: () => {} } });

test('sentences reference known verbs and every form has a kana reading', () => {
  const ids = new Set(VERBS.map(v => v.id));
  assert.equal(ids.size, VERBS.length);
  for (const sentence of SENTENCE_QUESTIONS) {
    assert.ok(ids.has(sentence.verbId), sentence.id);
    assert.ok(CONJUGATION_INFOS.some(info => info.type === sentence.conjugationType));
  }
  for (const verb of VERBS) {
    assert.match(verb.hiragana, /^[\p{Script=Hiragana}ー]+$/u, verb.id);
    for (const { type } of CONJUGATION_INFOS) {
      const form = conjugate(verb, type);
      assert.match(form.hiragana, /^[\p{Script=Hiragana}ー]+$/u, verb.id);
      assert.ok(form.kanji && form.romaji && form.explanation);
    }
  }
});

function typeAnswer(input: string, reading: string) {
  return Array.from(input).reduce((value, char) => quizInput(value + char, reading), '');
}

test('long vowels keep the kana distinctions in display and keyboard spellings', () => {
  for (const [reading, display, keyboard] of [
    ['おかあさん', 'okāsan', 'okaasan'], ['おにいさん', 'oniisan', 'oniisan'],
    ['くうき', 'kūki', 'kuuki'], ['おねえさん', 'onēsan', 'oneesan'],
    ['せんせい', 'sensei', 'sensei'], ['ゆうめい', 'yūmei', 'yuumei'],
    ['おおきい', 'ōkii', 'ookii'], ['とうきょう', 'tōkyō', 'toukyou'],
    ['カード', 'kādo', 'ka-do'], ['チーズ', 'chīzu', 'chi-zu'],
    ['スープ', 'sūpu', 'su-pu'], ['ケーキ', 'kēki', 'ke-ki'],
    ['コーヒー', 'kōhī', 'ko-hi-'],
  ]) {
    assert.equal(displayRomaji(reading), display);
    assert.equal(keyboardRomaji(reading), keyboard);
    for (const input of [display, keyboard, display.toUpperCase(), display.normalize('NFD')]) {
      assert.ok(matchesAnswer(input, reading, reading), input);
      assert.ok(matchesAnswer(typeAnswer(input, reading), reading, reading), input);
    }
  }
});

test('volitional forms use a single long ō in the library and quizzes', () => {
  const expected: Record<string, string> = {
    kaku: 'kakō', iku: 'ikō', nomu: 'nomō', hanasu: 'hanasō', matsu: 'matō',
    oyogu: 'oyogō', asobu: 'asobō', kau: 'kaō', kaeru: 'kaerō', shinu: 'shinō',
    taberu: 'tabeyō', miru: 'miyō', akeru: 'akeyō', okiru: 'okiyō', suru: 'shiyō', kuru: 'koyō',
  };
  const library = renderToStaticMarkup(createElement(Learn, {
    verbs: true, route: 'verbs', initial: 'N5', start: () => {}, toggleFurigana: () => {}, furigana: false,
  }));
  for (const [id, spelling] of Object.entries(expected)) {
    assert.equal(conjugate(VERBS.find(v => v.id === id)!, 'volitional').romaji, spelling);
    assert.ok(library.includes('· ' + spelling + '</p>'), spelling);
  }
  assert.doesNotMatch(library, /oō/);
  const sentence = verbQuiz('sentence', 50).find(q => q.id === 's_suru_volitional')!;
  assert.equal(sentence.correctRomaji, 'shiyō');
});

test('every quiz form accepts pasted and incremental rōmaji, kana and kanji', () => {
  for (const verb of VERBS) {
    for (const { type } of CONJUGATION_INFOS) {
      const { hiragana, kanji, romaji } = conjugate(verb, type);
      for (const input of [romaji, keyboardRomaji(hiragana), hiragana, kanji]) {
        assert.ok(matchesAnswer(input, kanji, hiragana), input);
        const typed = typeAnswer(input, hiragana);
        assert.equal(typed, input === kanji ? kanji : hiragana, input);
        assert.ok(matchesAnswer(typed, kanji, hiragana), input);
      }
    }
  }
});

test('quiz inputs preserve length and spelling', () => {
  for (const input of ['kakō', 'kakou', ' KAKŌ ', 'カコウ', 'kako\u0304']) {
    assert.ok(matchesAnswer(input, '書こう', 'かこう'), input);
  }
  for (const input of ['kako', 'kakoō', 'kakoo', 'かこ', 'かこお', 'かこうう', 'kākō', 'kakū']) {
    assert.ok(!matchesAnswer(input, '書こう', 'かこう'), input);
  }
  assert.ok(!matchesAnswer('sensē', '先生', 'せんせい'));
  assert.ok(!matchesAnswer('obasan', 'お婆さん', 'おばあさん'));
  assert.ok(!matchesAnswer('obāsan', '叔母さん', 'おばさん'));
});

test('every note generates four distinct choices without access to verb storage', () => {
  assert.equal(new Set(topics.map(t => t.id)).size, topics.length);
  assert.ok(topics.every(t => t.id));
  assert.equal(new Set(topics.map(t => t.formation)).size, topics.length);
  for (const level of levels) {
    const pool = topics.filter(t => t.level === level);
    assert.ok(pool.length >= 4);
    const quiz = grammarQuiz(pool);
    assert.equal(new Set(quiz.map(q => q.topic)).size, Math.min(10, pool.length));
    for (const t of pool) {
      assert.ok(t.usage && t.meaning && t.formation);
      const [{ topic, choices, example }] = grammarQuiz([t]);
      assert.equal(topic, t);
      assert.ok(t.examples.includes(example));
      assert.ok(choices.includes(topic));
      assert.equal(new Set(choices.map(c => c.meaning)).size, 4);
      assert.ok(choices.every(c => c.level === level));
    }
  }
});

test('both verb modes generate answers for a new learner', () => {
  for (const mode of ['standard','sentence'] as const) {
    const questions = verbQuiz(mode);
    assert.equal(questions.length, 10);
    assert.ok(questions.every(q => q.correctHiragana && q.isSentenceMode === (mode === 'sentence')));
  }
});

test('settings round-trip and recover from invalid storage', () => {
  const settings = { level: 'N2', limit: 5, keyboard: true, largeText: true, furigana: true };
  assert.deepEqual(readSettings(JSON.stringify(settings)), settings);
  for (const raw of [null, 'null', '{', '{"level":"N9","limit":0,"keyboard":"yes"}']) {
    assert.deepEqual(readSettings(raw), defaults);
  }
});

test('question limits and IDs follow content independently of order', () => {
  assert.equal(grammarQuiz(topics, 5).length, 5);
  assert.equal(grammarQuiz(topics.slice(0, 1), 50)[0].id, topics[0].id);
  const sentences = verbQuiz('sentence', 50);
  assert.deepEqual(sentences.map(q => q.id).sort(), SENTENCE_QUESTIONS.map(s => s.id).sort());
  assert.equal(new Set(sentences.map(q => q.id)).size, sentences.length);
  const verbs = verbQuiz('standard', 5);
  assert.equal(verbs.length, 5);
  for (const q of verbs) assert.equal(q.id, getSRSKey(q.verb.id, q.conjugationType));
});

test('review excludes unseen and future items', () => {
  const verbId = VERBS[0].id;
  const records = CONJUGATION_INFOS.slice(0, 2).map(({ type }, i) => ({
    verbId, conjugationType: type, interval: 1, repetitions: 1, easeFactor: 2.5, level: 1,
    lastReviewed: null, nextReviewDate: new Date(i * 10000).toISOString(),
  }));
  const pool = reviewPool(Object.fromEntries(records.map(r => [getSRSKey(verbId, r.conjugationType), r])), new Date(5000));
  assert.deepEqual(pool.due, [{ verbId, type: records[0].conjugationType }]);
  assert.equal(pool.unseen.length, pool.total - 2);
});

test('short quizzes count only actual answers and one streak day', () => {
  const now = new Date(2026, 6, 1, 12);
  const first = completeSession({ totalAnswered: 0, totalCorrect: 0, lastActiveDate: null, streak: 0 }, [true], now);
  const next = completeSession(first, [true, false], now);
  assert.equal(next.totalAnswered, 3);
  assert.equal(next.totalCorrect, 2);
  assert.equal(next.streak, 1);
});



test('examples have stable IDs, one highlight and readings for all kanji', () => {
  const ids = new Set<string>();
  for (const topic of topics) {
    assert.ok(topic.examples.length >= 2);
    assert.equal(new Set(topic.examples.map(e => e.sentence)).size, topic.examples.length);
    for (const example of topic.examples) {
      assert.ok(example.id && !ids.has(example.id), example.id);
      ids.add(example.id);
      assert.ok(example.focus.length && example.translation, example.id);
      assert.doesNotMatch(example.sentence, /[\[\]{}]/u);
      assert.doesNotMatch(example.kana, /[\p{Script=Han}{}]/u, example.id);
      assert.match(example.sentence, /[。？]$/u);
    }
  }
});

test('readings are optional, including in highlighted expressions', () => {
  for (const topic of topics) {
    const render = (enabled: boolean) => renderToStaticMarkup(
      createElement(Furigana.Provider, { value: enabled }, createElement(Note, { topic, detailed: true }))
    );
    const plain = render(false);
    const annotated = render(true);
    assert.doesNotMatch(plain, /<ruby>/);
    assert.equal(annotated.replace(/<ruby>([^<]+)<rt>[^<]+<\/rt><\/ruby>/g, '$1'), plain);
    assert.equal(annotated.match(/<mark>/g)?.length, topic.examples.length);
    if (topic.examples.some(e => e.focus.some(s => s.reading))) {
      assert.match(annotated, /<mark>[^<]*<ruby>/);
    }
  }
});

test('comparisons reference distinct topics and bookmarks tolerate stale data', () => {
  for (const { ids, tip } of pairs) {
    assert.equal(ids.length, 2);
    assert.notEqual(ids[0], ids[1]);
    assert.ok(ids.every(id => topicById.has(id)) && tip);
  }
  const id = topics[0].id;
  assert.deepEqual(readBookmarks(JSON.stringify([id, id, 'old-id', null])), [id]);
  for (const input of [null, '{', '{}', 'false']) assert.deepEqual(readBookmarks(input), []);
  assert.equal(readSettings('{"level":"N3","limit":5}').furigana, false);
});



test('comparison links show both guides and the quiz renders one question per selected topic', () => {
  const { ids } = pairs[0];
  const selection = ids.map(id => topicById.get(id)!);
  const html = renderToStaticMarkup(createElement(Learn, {
    verbs: false, route: 'learn/' + ids.join('/'), initial: 'N5',
    start: () => {}, toggleFurigana: () => {}, furigana: false,
  }));
  assert.match(html, /Key difference/);
  assert.match(html, /Quiz both topics/);
  for (const topic of selection) assert.ok(html.includes(topic.formation));
  const questions = grammarQuiz(selection);
  assert.deepEqual(new Set(questions.map(q => q.id)), new Set(ids));
  const quiz = renderToStaticMarkup(createElement(Quiz, {
    questions, keyboard: false, finish: () => {}, exit: () => {},
  }));
  assert.match(quiz, /Question 1 of 2/);
  assert.ok(quiz.replace(/<[^>]+>/g, '').includes(questions[0].example.sentence));
});
