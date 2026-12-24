import { completeSession, reviewPool, getSRSKey } from './src/srs';
import { defaults, readSettings } from './src/settings';
import assert from 'node:assert/strict';
import test from 'node:test';
import { grammarQuiz, topics, levels } from './src/grammar';
import { verbQuiz } from './src/verbQuiz';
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

test('every note generates an unambiguous four-choice question without access to verb storage', () => {
  assert.equal(new Set(topics.map(t => t.id)).size, topics.length);
  assert.ok(topics.every(t => t.id));
  assert.equal(new Set(topics.map(t => t.formation)).size, topics.length);
  for (const level of levels) {
    const pool = topics.filter(t => t.level === level);
    assert.ok(pool.length >= 4);
    const quiz = grammarQuiz(pool);
    assert.equal(new Set(quiz.map(q => q.topic)).size, Math.min(10, pool.length));
    for (const t of pool) {
      assert.ok(t.focus && t.after && t.meaning && t.translation && t.formation);
      const [{ topic, choices }] = grammarQuiz([t]);
      assert.equal(topic, t);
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
  const settings = { level: 'N2', limit: 5, keyboard: true, largeText: true };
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
