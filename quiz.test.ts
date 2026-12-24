import assert from 'node:assert/strict';
import test from 'node:test';
import { grammarQuiz, topics, levels } from './src/grammar';
import { verbQuiz } from './src/verbQuiz';
import { VERBS, SENTENCE_QUESTIONS, CONJUGATION_INFOS } from './src/data';
import { conjugate } from './src/conjugationEngine';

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
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => null, setItem: () => {} } });
  for (const mode of ['standard','sentence'] as const) {
    const questions = verbQuiz(mode);
    assert.equal(questions.length, 10);
    assert.ok(questions.every(q => q.correctHiragana && q.isSentenceMode === (mode === 'sentence')));
  }
});
