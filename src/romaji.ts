import { toHiragana, toKana, toRomaji } from 'wanakana';

// Preserve ー until we know whether we need a keyboard spelling or a macron.
function hiragana(text: string) {
  return toHiragana(text, { passRomaji: true, convertLongVowelMark: false });
}

export function keyboardRomaji(reading: string) {
  return toRomaji(hiragana(reading));
}

const macrons: Record<string, string> = { a: 'ā', i: 'ī', u: 'ū', e: 'ē', o: 'ō' };

// Apply within a word or stem. Keep いい and えい as ii and ei.
export function displayRomaji(reading: string) {
  return keyboardRomaji(reading).replace(/aa|uu|ee|o[ou]|[aeiou]-/g, pair => macrons[pair[0]]);
}

const extensions: Record<string, string> = { a: 'あ', i: 'い', u: 'う', e: 'え', o: 'う' };

export function quizInput(text: string, reading: string, composing = true) {
  // Leave the combining bar in place while the IME converts the base syllable.
  // This also handles a bar typed after the vowel has already become kana.
  const input = text.normalize().toLowerCase().replace(/[āīūēō]/g, vowel => vowel.normalize('NFD'));
  const kana = toKana(input, { IMEMode: composing });
  if (!kana.includes('\u0304')) return kana;

  const expected = hiragana(reading);
  return kana.replace(/\u0304/g, (bar, index) => {
    const vowel = toRomaji(kana[index - 1] ?? '').slice(-1);
    if (!extensions[vowel]) return bar;
    // Only the length mark is ambiguous. Never rewrite an explicitly typed kana.
    if (expected[index] === 'ー') return 'ー';
    if (vowel === 'o' && expected[index] === 'お') return 'お';
    return extensions[vowel];
  });
}

export function matchesAnswer(text: string, kanji: string, reading: string) {
  const value = text.trim().normalize();
  return value === kanji || hiragana(quizInput(value, reading, false)) === hiragana(reading);
}
