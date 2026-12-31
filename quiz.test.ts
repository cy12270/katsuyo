import { completeSession, reviewPool, getSRSKey } from './src/srs';
import { defaults, readSettings } from './src/settings';
import { Language, textFor } from './src/i18n';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Quiz } from './src/Quiz';
import { Learn } from './src/GrammarStudy';
import { chant, godanVerbs, memoryRound, vowels, vowelStep } from './src/memoryPractice';
import { minimalPairs } from './src/minimalPairs';
import { PairComparison } from './src/PairComparison';
import { pitchAccent, pitchBeats } from './src/pitchAccent';
import { ConjugationFlow } from './src/ConjugationGuide';
import { Furigana, Note } from './src/GrammarNote';
import assert from 'node:assert/strict';
import test from 'node:test';
import { grammarQuiz, parseExample, topics, levels, n5Units, n4Units, pairs, topicById, readBookmarks } from './src/grammar';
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
    verbs: true, route: 'verbs', initial: 'N5', start: () => {}, practiseForm: () => {}, toggleFurigana: () => {}, furigana: false,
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

test('Learn shows the conjugation guide with all groups and translated form lessons', () => {
  const html = renderToStaticMarkup(createElement(Furigana.Provider, { value: true },
    createElement(Learn, {
      verbs: false, route: 'learn/conjugation', initial: 'N5', start: () => {}, practiseForm: () => {},
      toggleFurigana: () => {}, furigana: true,
    })));
  assert.match(html, /href="#learn\/conjugation" aria-current="page"/);
  assert.match(html, /<ruby>/);
  for (const label of ['Target form', 'Practise this form', 'Godan example', 'Ichidan example', 'Irregular', 'shimasu', 'kimasu']) {
    assert.ok(html.includes(label), label);
  }
  for (const form of CONJUGATION_INFOS) {
    assert.ok(html.includes(form.name) && form.jpDescription && form.translation);
    const example = parseExample({ id: form.type, text: form.example, translation: form.translation });
    assert.doesNotMatch(example.kana, /[\p{Script=Han}{}]/u);
    const focus = example.focus.map(s => s.base).join('');
    assert.ok(VERBS.some(verb => conjugate(verb, form.type).kanji === focus), focus);
  }
});

test('form practice uses only the selected form, without repeats, up to the quiz limit', () => {
  for (const { type, name } of CONJUGATION_INFOS) {
    for (const limit of [5, 50]) {
      const questions = verbQuiz({ form: type }, limit);
      assert.equal(questions.length, Math.min(limit, VERBS.length));
      assert.equal(new Set(questions.map(q => q.verb.id)).size, questions.length);
      for (const q of questions) {
        assert.equal(q.conjugationType, type);
        assert.equal(q.id, getSRSKey(q.verb.id, type));
        assert.equal(q.prompt, name);
        assert.equal(q.isSentenceMode, false);
        assert.equal(q.correctHiragana, conjugate(q.verb, type).hiragana);
      }
    }
  }
});

test('Tokyo pitch contours count morae and keep the accent on ま in both polite forms', () => {
  const contour = (reading: string, drop: number) =>
    pitchBeats(reading, drop).map(beat => beat.high ? 'H' : 'L').join('');
  assert.equal(contour('かいて', 1), 'HLL');
  assert.equal(contour('いって', 0), 'LHH');
  assert.equal(contour('のんだ', 1), 'HLL');
  assert.equal(contour('たべよう', 3), 'LHHL');
  assert.equal(contour('しよう', 2), 'LHL');
  assert.equal(contour('きょう', 1), 'HL');
  // Dictionary, negative, te, past, potential, volitional (in that order).
  const reference: Record<string, string> = {
    kaku: '121122', iku: '000002', nomu: '121122', hanasu: '232233', matsu: '121122',
    oyogu: '232233', asobu: '000003', kau: '000002', kaeru: '131133', shinu: '000002',
    taberu: '221143', miru: '111132', akeru: '000003', okiru: '221143', suru: '000022', kuru: '111132',
  };
  for (const verb of VERBS) {
    const forms = [null, 'plain_negative', 'te_form', 'plain_past', 'potential', 'volitional'] as const;
    assert.equal(forms.map(type => pitchAccent(verb, type)).join(''), reference[verb.id], verb.id);
    for (const type of ['polite_present', 'polite_past'] as const) {
      const { hiragana } = conjugate(verb, type);
      assert.equal(pitchAccent(verb, type), hiragana.lastIndexOf('ま') + 1, hiragana);
    }
  }
});

test('library renders all readings and pitch challenges use the displayed contour', () => {
  const library = renderToStaticMarkup(createElement(Learn, {
    verbs: true, route: 'verbs', initial: 'N5', keyboard: true,
    start: () => {}, practiseForm: () => {}, toggleFurigana: () => {}, furigana: false,
  }));
  assert.equal(library.match(/class="pitch"/g)?.length, 128);
  for (const { pitch, options, answer, cue } of memoryRound('Pitch accent')) {
    const drop = pitchAccent(pitch.verb, pitch.type);
    const result = pitch.type ? conjugate(pitch.verb, pitch.type) : pitch.verb;
    assert.equal(cue, result.kanji);
    assert.equal(answer, '[' + drop + ']');
    assert.ok(options.includes(answer));
    assert.equal(options.length, pitchBeats(result.hiragana, drop).length);
    assert.ok(library.includes('aria-label="' + result.hiragana + ' · Tokyo pitch'));
  }
});

test('diagram matches every conjugation and highlights exactly one Godan pattern', () => {
  for (const verb of VERBS) {
    for (const { type } of CONJUGATION_INFOS) {
      const html = renderToStaticMarkup(createElement(ConjugationFlow, { verb, type }));
      const text = html.replace(/<[^>]*>/g, '');
      const form = conjugate(verb, type);
      for (const reading of [verb.hiragana, form.hiragana]) {
        assert.ok(html.includes('aria-label="' + reading + ' · Tokyo pitch'), reading);
      }
      assert.ok(text.includes(verb.kanji + verb.romaji), verb.id);
      assert.ok(text.includes(form.kanji + form.romaji), form.kanji);
      assert.doesNotMatch(text, /undefined/);
      if (verb.group !== 'Godan') continue;
      const selected = [...html.matchAll(/<li aria-current="true"[^>]*>(.*?)<\/li>/g)];
      assert.equal(selected.length, 1, form.kanji);
      const pattern = selected[0][1].replace(/<[^>]*>/g, '');
      const suffix = form.kanji.slice(verb.kanji.length - 1);
      if (type === 'te_form' || type === 'plain_past') {
        assert.ok(pattern.endsWith('→ ' + (verb.id === 'iku' ? form.kanji : suffix)), pattern);
      } else {
        assert.ok(pattern.startsWith(suffix[0]), pattern);
      }
    }
  }
});

test('each memorisation activity is reachable from Learn', () => {
  for (const [suffix, title] of [
    ['', 'Godan vowel chart'], ['/chant', 'て-form memory chant'],
    ['/ladder', 'Conjugation ladder'], ['/challenges', 'Which group'],
    ['/challenges/vowels', 'Which kana'], ['/minimal-pairs', 'Compare conjugations'],
  ]) {
    const html = renderToStaticMarkup(createElement(Learn, {
      verbs: false, route: 'learn/memorisation' + suffix, initial: 'N5', keyboard: true,
      start: () => {}, practiseForm: () => {}, toggleFurigana: () => {}, furigana: false,
    }));
    assert.ok(html.includes('href="#learn/memorisation" aria-current="page"'));
    assert.ok(html.includes(title), title);
    if (suffix === '/ladder') {
      assert.ok(html.includes('Backspace') && html.includes('Reveal answer'));
      for (const form of CONJUGATION_INFOS) assert.ok(html.includes(form.name));
    }
  }
});

test('minimal pairs compare the same reading across all available forms without altering the library', () => {
  const expected = [
    ['帰る', '変える', 1, 0], ['切る', '着る', 1, 0], ['練る', '寝る', 1, 0],
    ['買う', '飼う', 0, 1], ['減る', '経る', 0, 1], ['要る', '居る', 0, 0],
  ];
  assert.equal(VERBS.length, 16);
  assert.deepEqual(minimalPairs.map(({ verbs: [a, b] }) =>
    [a.kanji, b.kanji, pitchAccent(a), pitchAccent(b)]), expected);
  for (const pair of minimalPairs) {
    const [a, b] = pair.verbs;
    assert.equal(a.hiragana, b.hiragana);
    assert.equal(a.romaji, b.romaji);
    const html = renderToStaticMarkup(createElement(PairComparison, { pair, expanded: true }));
    assert.equal(html.match(/scope="row"/g)?.length, 7);
    for (const verb of pair.verbs) {
      assert.ok(html.includes(verb.meaning));
      for (const { type } of CONJUGATION_INFOS) {
        const result = conjugate(verb, type);
        const drop = pitchAccent(verb, type);
        if (type === 'potential' && ['減る', '経る', '要る'].includes(verb.kanji)) {
          assert.equal(drop, null);
          assert.ok(html.includes('Unlisted in OJAD') && !html.includes(result.kanji));
          continue;
        }
        assert.ok(Number.isInteger(drop) && drop >= 0 && drop < pitchBeats(result.hiragana, drop).length);
        assert.ok(html.includes(result.kanji) && html.includes(result.romaji), result.kanji);
        assert.ok(html.includes('aria-label="' + result.hiragana + ' · Tokyo pitch'));
      }
    }
  }
});

test('minimal pair rounds ask both sides exactly once and exclude identical pitches', () => {
  const cards = memoryRound('Minimal pairs');
  assert.equal(cards.length, 10);
  assert.equal(new Set(cards.map(c => c.pitch.verb.id)).size, 10);
  for (const { pair, cue, options, answer, pitch } of cards) {
    const [a, b] = pair!.verbs;
    assert.equal(a.hiragana, cue);
    assert.equal(b.hiragana, cue);
    assert.notEqual(pitchAccent(a), pitchAccent(b));
    assert.equal(answer, pitch.verb.kanji + ' · ' + pitch.verb.meaning);
    assert.deepEqual(new Set(options), new Set([a, b].map(v => v.kanji + ' · ' + v.meaning)));
  }
});

test('Godan chart and chant cover all endings and the 行く exception', () => {
  assert.deepEqual(chant.map(row => row.cue + '→' + row.answer), [
    'う・つ・る→って', 'む・ぶ・ぬ→んで', 'く→いて', 'ぐ→いで', 'す→して', '行く→って',
  ]);
  for (const verb of godanVerbs) {
    const steps = vowels.map(v => vowelStep(verb, v));
    assert.equal(new Set(steps.map(s => s.kana)).size, 5);
    assert.equal(steps[2].result.kanji, verb.kanji);
    for (const step of steps) {
      assert.equal(step.result.kanji, verb.kanji.slice(0, -1) + step.kana + step.suffix);
      assert.ok(step.gloss);
    }
    const line = chant.find(l => verb.id === 'iku' ? l.cue === '行く' : l.cue.includes(verb.hiragana.slice(-1)))!;
    assert.equal(verb.kanji.slice(0, -1) + line.answer, conjugate(verb, 'te_form').kanji);
    assert.ok(line.spoken.includes(line.form.hiragana));
  }
});

test('memory rounds have distinct cues, one correct choice and meaningful feedback', () => {
  for (const mode of ['Chant recall', 'Vowel shifts', 'Reverse conjugation', 'Verb groups'] as const) {
    const cards = memoryRound(mode);
    assert.equal(cards.length, mode === 'Chant recall' ? chant.length : 5);
    assert.equal(new Set(cards.map(c => c.cue)).size, cards.length);
    for (const c of cards) {
      assert.ok(c.prompt && c.feedback && c.answer);
      assert.equal(c.options.length, new Set(c.options).size);
      assert.ok(c.options.includes(c.answer));
      if (mode === 'Reverse conjugation') {
        const verb = VERBS.find(v => v.kanji === c.answer)!;
        assert.ok(CONJUGATION_INFOS.some(f => conjugate(verb, f.type).hiragana === c.cue));
      }
    }
  }
});

for (const { level, units, sizes, total, legacyStart } of [
  { level: 'N5', units: n5Units, sizes: Array(10).fill(10), total: 100, legacyStart: 1 },
  { level: 'N4', units: n4Units, sizes: [10,12,10,10,8,12,8,12,12,12,14,8], total: 128, legacyStart: 17 },
] as const) {
  test(level + ' keeps the original bookmarks and gives every lesson readings, a mistake and a contrast', () => {
    const lessons = units.flatMap(u => u.lessons);
    assert.deepEqual(units.map(u => u.lessons.length), sizes);
    assert.deepEqual(lessons, topics.filter(t => t.level === level));
    assert.equal(lessons.length, total);
    for (let id = legacyStart; id < legacyStart + 16; id++) {
      const legacy = topicById.get('grammar-' + String(id).padStart(4, '0'))!;
      assert.ok(lessons.includes(legacy));
      assert.deepEqual(legacy.examples.map(e => e.id), [legacy.id + '-a', legacy.id + '-b']);
    }
    for (const t of lessons) {
      assert.ok(t.mistake && t.mistake.length > 20, t.id);
      assert.ok(pairs.some(p => p.ids.includes(t.id) && p.ids.every(id => topicById.get(id)?.level === level)), t.id);
      const html = renderToStaticMarkup(createElement(Note, { topic: t, detailed: true }));
      assert.ok(html.includes('Common mistake'));
      assert.equal(t.examples.length, 2);
      assert.equal(t.examples.filter(e => e.distractor).length, 1);
      for (const e of t.examples) {
        assert.ok([...e.before, ...e.focus, ...e.after].some(part => part.reading), e.id);
        assert.match(e.romaji!, /^[^{}\[\]\p{Script=Han}\p{Script=Hiragana}]+[.?!]$/u, e.id);
        assert.ok(html.includes(e.romaji!.replaceAll("'", '&#x27;')), e.id);
      }
    }
  });

  test(level + ' units and both quiz formats are reachable with no answer in the gap prompt', () => {
    const renderLearn = (route: string) => renderToStaticMarkup(createElement(Learn, {
      verbs: false, route, initial: level === 'N5' ? 'N4' : 'N5', start: () => {}, practiseForm: () => {},
      toggleFurigana: () => {}, furigana: true,
    }));
    const root = 'learn/' + level.toLowerCase();
    const overview = renderLearn(root);
    assert.ok(overview.includes(total + ' lessons'));
    for (const unit of units) {
      const route = root + '/' + unit.number;
      assert.ok(overview.includes('href="#' + route + '"'));
      const html = renderLearn(route);
      assert.ok(html.includes('Unit ' + unit.number + ' · ' + unit.name));
      const first = renderLearn('learn/' + unit.lessons[0].id);
      assert.ok(first.includes('href="#' + route + '"') && first.includes(level + ' · Unit ' + unit.number));
      assert.ok(first.includes('href="#learn/' + unit.lessons[1].id + '"'));
      assert.ok(html.includes('Quiz this unit') && html.includes('Fill the gap'));
      for (const t of unit.lessons) assert.ok(html.includes('href="#learn/' + t.id + '"'));
      for (const mode of ['gap', 'meaning'] as const) {
        const questions = grammarQuiz(unit.lessons, 50, mode);
        assert.equal(questions.length, unit.lessons.length);
        for (const q of questions) {
          assert.equal(q.topic.unit, unit.number);
          assert.equal(q.topic.level, level);
          if (mode === 'meaning') {
            assert.equal(q.completions, undefined);
            assert.ok(q.choices.every(t => !!t.quizOnFormation === !!q.topic.quizOnFormation), q.id);
            assert.ok(q.choices.some(t => pairs.some(p => t !== q.topic && p.ids.includes(t.id) && p.ids.includes(q.id))));
            continue;
          }
          assert.equal(new Set(q.completions).size, 2, q.id);
          assert.ok(q.completions?.includes(q.example.focusReading));
          const prompt = renderToStaticMarkup(createElement(Quiz, {
            questions: [q], keyboard: false, finish: () => {}, exit: () => {},
          }));
          assert.ok(prompt.includes('＿＿＿') && !prompt.includes('ja-Latn'), q.id);
          assert.ok(q.completions.every(choice => prompt.includes(choice)));
          assert.match(q.example.distractor!, /^[ぁ-ゖァ-ヺー、]+$/u, q.id);
        }
      }
    }
  });
}

test('a て-form formation question cannot offer its use in a sequence as another correct answer', () => {
  const [question] = grammarQuiz([topicById.get('n5-08-06')!]);
  const html = renderToStaticMarkup(createElement(Quiz, {
    questions: [question], keyboard: false, finish: () => {}, exit: () => {},
  }));
  assert.match(html, /How is the highlighted form built/);
  assert.equal(question.choices.length, 4);
  assert.ok(question.choices.every(t => t.quizOnFormation));
  assert.doesNotMatch(html, /Link actions in time order/);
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
  const settings = { locale: 'zh-Hant', level: 'N2', limit: 5, keyboard: true, largeText: true, furigana: true };
  assert.deepEqual(readSettings(JSON.stringify(settings)), settings);
  assert.equal(readSettings('{"level":"N4","keyboard":true}').locale, 'en');
  assert.deepEqual(readSettings('{"locale":"invalid","level":"N4","keyboard":true}'), { ...defaults, level: 'N4', keyboard: true });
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
    start: () => {}, practiseForm: () => {}, toggleFurigana: () => {}, furigana: false,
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

const zh = textFor('zh-Hant');

test('Traditional Chinese covers every lesson, example, comparison and unit without changing Japanese or IDs', () => {
  for (const level of levels) {
    const meaningSet = new Set<string>();
    for (const source of topics.filter(t => t.level === level)) {
      const local = zh.topic(source);
      assert.equal(local.id, source.id);
      assert.ok(local.formation && !/[a-z]{4,}/i.test(local.formation), source.id);
      assert.ok(local.meaning && !meaningSet.has(local.meaning), source.id);
      meaningSet.add(local.meaning);
      for (const field of ['meaning', 'usage', 'mistake'] as const) {
        if (source[field]) {
          assert.notEqual(local[field], source[field], source.id);
          assert.match(local[field]!, /\p{Script=Han}/u, source.id);
        }
      }
      assert.equal(local.examples.length, source.examples.length);
      for (const [i, example] of local.examples.entries()) {
        assert.match(example.translation, /\p{Script=Han}/u, example.id);
        assert.deepEqual(example, { ...source.examples[i], translation: example.translation });
      }
    }
  }
  for (const pair of pairs) {
    assert.notEqual(zh.tip(pair), pair.tip);
    assert.match(zh.tip(pair), /\p{Script=Han}/u);
  }
  for (const unit of [...n5Units, ...n4Units]) assert.match(zh.unitName(unit), /\p{Script=Han}/u);
});

test('Traditional Chinese grammar choices and gap clues use the selected example', () => {
  const source = topicById.get('n5-01-01')!;
  const render = (mode: 'gap' | 'meaning') => {
    const questions = grammarQuiz([source], 1, mode);
    const html = renderToStaticMarkup(createElement(Language.Provider, { value: 'zh-Hant' },
      createElement(Quiz, { questions, keyboard: false, finish: () => {}, exit: () => {} })));
    return { html, question: questions[0] };
  };
  const gap = render('gap');
  assert.match(gap.html, /我現在是學生。/);
  assert.match(gap.html, /lang="zh-Hant" aria-label="空格"/);
  for (const option of gap.question.completions!) assert.ok(gap.html.includes(option));
  const quiz = render('meaning');
  assert.match(quiz.html, /第 1 題，共 1 題/);
  for (const choice of quiz.question.choices) assert.ok(quiz.html.includes(zh.topic(choice).meaning));
  const second = renderToStaticMarkup(createElement(Language.Provider, { value: 'zh-Hant' },
    createElement(Note, { topic: source, example: source.examples[1] })));
  assert.match(second, /我媽媽是醫生。/);
  assert.doesNotMatch(second, /我現在是學生。/);
});

test('all verb forms, sentence translations and memory activities have Chinese study text', () => {
  for (const info of CONJUGATION_INFOS) {
    const local = zh.formInfo(info);
    assert.equal(local.example, info.example);
    assert.notEqual(local.name, info.name);
    assert.match(local.jpDescription, /\p{Script=Han}/u);
    assert.match(local.translation, /\p{Script=Han}/u);
    for (const q of verbQuiz({ form: info.type }, VERBS.length)) {
      assert.match(zh.verb(q.verb).meaning, /\p{Script=Han}/u);
      assert.match(zh.gloss(q.verb, info.type), /\p{Script=Han}/u);
      assert.notEqual(zh.explain(q), q.explanation);
      assert.ok(zh.explain(q).includes(q.correctKanji), q.id);
    }
  }
  for (const q of verbQuiz('sentence', 50)) assert.match(zh.sentence(q)!, /\p{Script=Han}/u);
  for (const pair of minimalPairs) {
    const local = zh.pair(pair);
    assert.notEqual(local.hint, pair.hint);
    for (const verb of local.verbs) assert.match(verb.meaning, /\p{Script=Han}/u);
    for (const translation of local.translations) assert.match(translation, /\p{Script=Han}/u);
  }
  for (const mode of ['Verb groups', 'Vowel shifts', 'Reverse conjugation', 'Chant recall', 'Pitch accent', 'Minimal pairs'] as const) {
    for (const card of memoryRound(mode)) {
      const { prompt, label, feedback } = card.describe(zh);
      assert.match(prompt, /\p{Script=Han}/u);
      assert.ok(feedback);
      if (label) {
        assert.match(label(card.answer), /\p{Script=Han}/u);
        assert.equal(new Set(card.options.map(label)).size, card.options.length);
      }
    }
  }
});
