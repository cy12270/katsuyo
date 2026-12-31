import { CONJUGATION_INFOS, VERBS } from './data';
import { conjugate } from './conjugationEngine';
import { godanPatterns, meaning, rows } from './verbPatterns';
import { minimalPairs, type VerbPair } from './minimalPairs';
import { shuffle } from './shuffle';
import type { Verb } from './types';
import { pitchAccent, pitchBeats, type PitchTarget } from './pitchAccent';

export const godanVerbs = VERBS.filter(v => v.group === 'Godan');
export const vowels = [
  { letter: 'A', label: 'Negative', type: 'plain_negative' },
  { letter: 'I', label: 'Polite', type: 'polite_present' },
  { letter: 'U', label: 'Dictionary', type: null },
  { letter: 'E', label: 'Potential', type: 'potential' },
  { letter: 'O', label: 'Volitional', type: 'volitional' },
] as const;

export function vowelStep(verb: Verb, column: typeof vowels[number]) {
  const end = verb.hiragana.slice(-1);
  const result = column.type ? conjugate(verb, column.type) : verb;
  const kana = result.hiragana[verb.hiragana.length - 1];
  const suffix = result.hiragana.slice(verb.hiragana.length);
  const gloss = column.type ? meaning(verb, column.type) : verb.meaning;
  return { ...column, result, end, kana, suffix, gloss };
}

function chantLine(verb: Verb, cue: string) {
  const form = conjugate(verb, 'te_form');
  const answer = form.hiragana.slice(verb.hiragana.length - 1);
  const spoken = verb.id === 'iku' ? 'いく、いって。'
    : cue.replaceAll('・', '、') + '、' + answer + '。' + verb.hiragana + '、' + form.hiragana + '。';
  return { cue, answer, verb, form, spoken };
}

export const chant = [...godanPatterns('te_form').values()].map(endings => {
  const example = godanVerbs.find(v => v.id !== 'iku' && v.hiragana.endsWith(endings[0]))!;
  return chantLine(example, endings.join('・'));
});
chant.push(chantLine(godanVerbs.find(v => v.id === 'iku')!, '行く'));

export type Challenge = 'Verb groups' | 'Vowel shifts' | 'Reverse conjugation' | 'Chant recall' | 'Pitch accent' | 'Minimal pairs';
export type Card = {
  prompt: string;
  cue: string;
  reading?: string;
  options: string[];
  answer: string;
  feedback: string;
  pitch: PitchTarget;
  pair?: VerbPair;
};

function choices(pool: string[], answer: string) {
  return shuffle([answer, ...shuffle(pool.filter(choice => choice !== answer)).slice(0, 3)]);
}

export function memoryRound(mode: Challenge): Card[] {
  if (mode === 'Minimal pairs') {
    const label = (verb: Verb) => verb.kanji + ' · ' + verb.meaning;
    const contrasts = minimalPairs.filter(({ verbs: [a, b] }) => pitchAccent(a) !== pitchAccent(b));
    return shuffle(contrasts.flatMap(pair => pair.verbs.map((verb, i) => ({
      prompt: 'Which verb matches this pitch?',
      cue: verb.hiragana, reading: verb.romaji,
      options: shuffle(pair.verbs.map(label)), answer: label(verb),
      pitch: { verb }, pair, feedback: pair.examples[i],
    }))));
  }
  if (mode === 'Pitch accent') {
    const forms = shuffle([null, ...CONJUGATION_INFOS.map(f => f.type)]);
    return shuffle(VERBS).slice(0, 5).map((verb, i) => {
      const type = forms[i];
      const result = type ? conjugate(verb, type) : verb;
      const drop = pitchAccent(verb, type);
      const beats = pitchBeats(result.hiragana, drop);
      return {
        prompt: 'After which beat does the pitch drop? [0] means no drop.',
        // 帰る and 買える share a reading but have different pitch.
        cue: result.kanji, reading: result.hiragana + ' · ' + result.romaji,
        answer: '[' + drop + ']', options: beats.map((_, j) => '[' + j + ']'),
        pitch: { verb, type },
        feedback: result.kanji + (drop ? ' · Drop after ' + beats[drop - 1].kana + ' (beat ' + drop + ')' : ' · No pitch drop'),
      };
    });
  }
  if (mode === 'Chant recall') {
    const endings = [...new Set(chant.map(line => line.answer))];
    return shuffle(chant).map(({ cue, answer, verb, form }) => ({
      prompt: 'Which て-form ending completes the chant?',
      pitch: { verb, type: 'te_form' },
      cue, answer, options: choices(endings, answer),
      feedback: verb.kanji + ' → ' + form.kanji + ' · ' + form.romaji,
    }));
  }
  if (mode === 'Vowel shifts') {
    const targets = shuffle(vowels.filter(v => v.type));
    return shuffle(godanVerbs).slice(0, 5).map((verb, i) => {
      const step = vowelStep(verb, targets[i % targets.length]);
      return {
        prompt: 'Which kana comes before ' + step.suffix + ' in the ' + step.label.toLowerCase() + ' form?',
        cue: verb.kanji, reading: verb.romaji, answer: step.kana,
        pitch: { verb, type: step.type },
        options: [...rows[step.end]],
        feedback: step.end + ' → ' + step.kana + ' + ' + step.suffix + ' · ' + step.result.kanji + ' (' + step.result.romaji + ')',
      };
    });
  }
  if (mode === 'Verb groups') {
    const options = ['Godan', 'Ichidan', 'Irregular'];
    const samples = options.map(group => shuffle(VERBS.filter(v => v.group === group))[0]);
    const extra = shuffle(VERBS.filter(v => !samples.includes(v))).slice(0, 2);
    return shuffle([...samples, ...extra]).map(verb => ({
      prompt: 'Which group does this verb belong to?',
      pitch: { verb },
      cue: verb.kanji, reading: verb.romaji, options, answer: verb.group,
      feedback: verb.kanji + ' → ' + conjugate(verb, 'polite_present').kanji + ' · ' + verb.meaning,
    }));
  }
  const forms = shuffle(CONJUGATION_INFOS);
  return shuffle(VERBS).slice(0, 5).map((verb, i) => {
    const form = forms[i];
    const result = conjugate(verb, form.type);
    return {
      prompt: form.name + ' · Which dictionary form does this come from?',
      pitch: { verb, type: form.type },
      cue: result.hiragana, reading: result.romaji, answer: verb.kanji,
      options: choices(VERBS.map(v => v.kanji), verb.kanji),
      feedback: verb.kanji + ' → ' + result.kanji + ' · ' + verb.meaning,
    };
  });
}
