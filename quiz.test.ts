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
import { verbInput, verbQuiz } from './src/verbQuiz';
import { VERBS, SENTENCE_QUESTIONS, CONJUGATION_INFOS } from './src/data';
import { conjugate } from './src/conjugationEngine';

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

test('each conjugation explains its own answer and accepts its displayed romaji', () => {
  for (const verb of VERBS) {
    for (const { type } of CONJUGATION_INFOS) {
      const form = conjugate(verb, type);
      assert.ok(form.explanation.includes(form.kanji), form.explanation);
      assert.doesNotMatch(form.explanation, /[{}]/);
      const typed = [...form.romaji].reduce((text, key) => verbInput(text + key), '');
      assert.equal(typed, form.hiragana, form.romaji);
      assert.equal(verbInput(form.romaji.replace('ō', 'ou')), form.hiragana, form.romaji);
    }
  }
  assert.equal(verbInput('KAKŌ'), 'かこう');
  assert.equal(verbInput('書こう'), '書こう');
  assert.notEqual(verbInput('kakoō'), 'かこう');
});

test('て-form, plain past and volitional cover every Godan ending and the exceptions', () => {
  const examples = [
    ['買う', '買って', '買った', 'kaō'],
    ['待つ', '待って', '待った', 'matō'],
    ['帰る', '帰って', '帰った', 'kaerō'],
    ['飲む', '飲んで', '飲んだ', 'nomō'],
    ['遊ぶ', '遊んで', '遊んだ', 'asobō'],
    ['死ぬ', '死んで', '死んだ', 'shinō'],
    ['書く', '書いて', '書いた', 'kakō'],
    ['泳ぐ', '泳いで', '泳いだ', 'oyogō'],
    ['話す', '話して', '話した', 'hanasō'],
    ['行く', '行って', '行った', 'ikō'],
    ['食べる', '食べて', '食べた', 'tabeyō'],
    ['する', 'して', 'した', 'shiyō'],
    ['来る', '来て', '来た', 'koyō'],
  ];
  for (const [dictionary, te, past, volitional] of examples) {
    const verb = VERBS.find(v => v.kanji === dictionary)!;
    assert.equal(conjugate(verb, 'te_form').kanji, te);
    const answer = conjugate(verb, 'plain_past');
    assert.equal(answer.kanji, past);
    assert.doesNotMatch(answer.explanation, /かった/);
    assert.equal(conjugate(verb, 'volitional').romaji, volitional);
  }
});

test('sentence quizzes explain the context only in feedback and keep existing review keys', () => {
  const questions = verbQuiz('sentence', SENTENCE_QUESTIONS.length);
  for (const sentence of SENTENCE_QUESTIONS) {
    const q = questions.find(item => item.id === sentence.id)!;
    assert.ok(q.explanation.includes(sentence.contextHint));
    assert.ok(!q.prompt.includes(sentence.contextHint));
  }
  const trip = questions.find(q => q.id === 's_iku_polite_present')!;
  assert.equal(getSRSKey(trip.verb.id, trip.conjugationType), 'iku_polite_present');
  assert.match(trip.prompt, /Non-past/);
  assert.match(trip.explanation, /明日.*future/);
  assert.equal(trip.correctKanji, '行きます');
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



test('both libraries link to the grammar systems note, with optional readings and no quiz', () => {
  function render(route: string, furigana = false) {
    return renderToStaticMarkup(createElement(Furigana.Provider, { value: furigana }, createElement(Learn, {
      verbs: route === 'verbs', route, initial: 'N5',
      start: () => {}, toggleFurigana: () => {}, furigana,
    })));
  }
  for (const route of ['learn', 'verbs']) {
    assert.match(render(route), /href="#learn\/grammar-systems"/);
  }
  const note = render('learn/grammar-systems');
  assert.match(note, /学校文法/);
  assert.match(note, /教育文法/);
  assert.match(note, /書い \+ て/);
  assert.match(note, /書いて/);
  assert.match(note, /食べない/);
  assert.doesNotMatch(note, /<ruby>|[{}]|Quiz this/);
  const annotated = render('learn/grammar-systems', true);
  assert.match(annotated, /<ruby>連用形<rt>れんようけい<\/rt><\/ruby>/);
  assert.doesNotMatch(annotated, /[{}]/);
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
