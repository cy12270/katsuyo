import type { ConjugationType, Verb } from './types';

export type PitchTarget = { verb: Verb; type?: ConjugationType | null };

// Tokyo accent nucleus (one-based mora, 0 for no drop). Sources in ARCHITECTURE.md.
// The ます and ました endings both drop after ま.
function accents(dictionary: number, masu: number, nai: number, te: number, ta: number, potential: number | null, volitional: number) {
  return { dictionary, polite_present: masu, polite_past: masu, plain_negative: nai,
    te_form: te, plain_past: ta, potential, volitional };
}

const patterns: Record<string, ReturnType<typeof accents>> = {
  kaku:   accents(1, 3, 2, 1, 1, 2, 2),
  iku:    accents(0, 3, 0, 0, 0, 0, 2),
  nomu:   accents(1, 3, 2, 1, 1, 2, 2),
  hanasu: accents(2, 4, 3, 2, 2, 3, 3),
  matsu:  accents(1, 3, 2, 1, 1, 2, 2),
  oyogu:  accents(2, 4, 3, 2, 2, 3, 3),
  asobu:  accents(0, 4, 0, 0, 0, 0, 3),
  kau:    accents(0, 3, 0, 0, 0, 0, 2),
  kaeru:  accents(1, 4, 3, 1, 1, 3, 3),
  shinu:  accents(0, 3, 0, 0, 0, 0, 2),
  taberu: accents(2, 3, 2, 1, 1, 4, 3),
  miru:   accents(1, 2, 1, 1, 1, 3, 2),
  akeru:  accents(0, 3, 0, 0, 0, 0, 3),
  okiru:  accents(2, 3, 2, 1, 1, 4, 3),
  suru:   accents(0, 2, 0, 0, 0, 2, 2),
  kuru:   accents(1, 2, 1, 1, 1, 3, 2),

  // Minimal pairs. A null means OJAD lists no potential form for this sense.
  'kaeru-change':  accents(0, 3, 0, 0, 0, 0, 3),
  'kiru-cut':      accents(1, 3, 2, 1, 1, 2, 2),
  'kiru-wear':     accents(0, 2, 0, 0, 0, 0, 2),
  'neru-knead':    accents(1, 3, 2, 1, 1, 2, 2),
  'neru-sleep':    accents(0, 2, 0, 0, 0, 0, 2),
  'kau-keep':      accents(1, 3, 2, 1, 1, 2, 2),
  'heru-decrease': accents(0, 3, 0, 0, 0, null, 2),
  'heru-pass':     accents(1, 2, 1, 1, 1, null, 2),
  'iru-need':      accents(0, 3, 0, 0, 0, null, 2),
  'iru-exist':     accents(0, 2, 0, 0, 0, 0, 2),
};

export function pitchAccent(verb: Verb, type?: ConjugationType | null) {
  return patterns[verb.id]?.[type ?? 'dictionary'];
}

export function pitchBeats(reading: string, drop: number) {
  // Small glides share a beat. っ, ん and the second half of a long vowel each get one.
  const morae = reading.match(/.[ゃゅょぁぃぅぇぉゎ]?/gu) ?? [];
  return morae.map((kana, i) => ({
    kana,
    high: drop === 1 ? i === 0 : i > 0 && (drop === 0 || i < drop),
  }));
}
