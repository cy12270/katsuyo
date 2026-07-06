import { Verb, ConjugationType } from './types';

interface ConjugatedForm {
  kanji: string;
  hiragana: string;
  romaji: string;
  explanation: string;
}

export function conjugate(verb: Verb, type: ConjugationType): ConjugatedForm {
  // --- Irregular Verbs ---
  if (verb.group === 'Irregular') {
    if (verb.id === 'suru') {
      switch (type) {
        case 'polite_present':
          return {
            kanji: 'します',
            hiragana: 'します',
            romaji: 'shimasu',
            explanation: 'する (suru) is a highly irregular verb. Its polite non-past (Masu-form) becomes します (shimasu).'
          };
        case 'polite_past':
          return {
            kanji: 'しました',
            hiragana: 'しました',
            romaji: 'shimashita',
            explanation: 'する (suru) past polite form (Mashita-form) is しました (shimashita).'
          };
        case 'plain_negative':
          return {
            kanji: 'しない',
            hiragana: 'しない',
            romaji: 'shinai',
            explanation: 'する (suru) has an irregular plain negative form, which is しない (shinai).'
          };
        case 'te_form':
          return {
            kanji: 'して',
            hiragana: 'して',
            romaji: 'shite',
            explanation: 'する (suru) irregular Te-form is して (shite), used for requests or connecting sentences.'
          };
        case 'plain_past':
          return {
            kanji: 'した',
            hiragana: 'した',
            romaji: 'shita',
            explanation: 'する (suru) casual past (Ta-form) is した (shita).'
          };
        case 'potential':
          return {
            kanji: 'できる',
            hiragana: 'できる',
            romaji: 'dekiru',
            explanation: 'The potential form (expressing capacity) of する is completely irregular: できる (dekiru, to be able to do).'
          };
        case 'volitional':
          return {
            kanji: 'しよう',
            hiragana: 'しよう',
            romaji: 'shiyō',
            explanation: 'The volitional form ("let\'s do") of する is しよう (shiyō).'
          };
      }
    }

    if (verb.id === 'kuru') {
      switch (type) {
        case 'polite_present':
          return {
            kanji: '来ます',
            hiragana: 'きます',
            romaji: 'kimasu',
            explanation: '来る/くる (kuru) is irregular. In polite present form, the vowel of the stem shifts from "ku" to "ki", becoming 来ます (kimasu, きます).'
          };
        case 'polite_past':
          return {
            kanji: '来ました',
            hiragana: 'きました',
            romaji: 'kimashita',
            explanation: '来る/くる (kuru) past polite form shifts vowel to "ki", becoming 来ました (kimashita, きました).'
          };
        case 'plain_negative':
          return {
            kanji: '来ない',
            hiragana: 'こない',
            romaji: 'konai',
            explanation: '来る/くる (kuru) plain negative shifts vowel to "ko", becoming 来ない (konai, こない).'
          };
        case 'te_form':
          return {
            kanji: '来て',
            hiragana: 'きて',
            romaji: 'kite',
            explanation: '来る/くる (kuru) Te-form shifts vowel to "ki", becoming 来て (kite, きて).'
          };
        case 'plain_past':
          return {
            kanji: '来た',
            hiragana: 'きた',
            romaji: 'kita',
            explanation: '来る/くる (kuru) plain past shifts vowel to "ki", becoming 来た (kita, きた).'
          };
        case 'potential':
          return {
            kanji: '来られる',
            hiragana: 'こられる',
            romaji: 'korareru',
            explanation: 'The potential form ("can come") of 来る is 来られる (korareru, こられる).'
          };
        case 'volitional':
          return {
            kanji: '来よう',
            hiragana: 'こよう',
            romaji: 'koyō',
            explanation: 'The volitional form ("let\'s come") of 来る is 来よう (koyō, こよう).'
          };
      }
    }
  }

  // --- Ichidan Verbs ---
  if (verb.group === 'Ichidan') {
    // Stem in Kanji: strip trailing 'る' (e.g. 食べる -> 食べ)
    // Stem in Hiragana: strip trailing 'る' (e.g. たべる -> たべ)
    // Stem in Romaji: strip trailing 'ru' (e.g. taberu -> tabe)
    const kanjiStem = verb.kanji.slice(0, -1);
    const hiraganaStem = verb.hiragana.slice(0, -1);
    const romajiStem = verb.romaji.slice(0, -2); // standard ends in 'ru'

    switch (type) {
      case 'polite_present':
        return {
          kanji: `${kanjiStem}ます`,
          hiragana: `${hiraganaStem}ます`,
          romaji: `${romajiStem}masu`,
          explanation: `For Ichidan verbs like ${verb.kanji}, drop the final "ru" to get the root stem (${kanjiStem}), then add the polite suffix "ます" (masu).`
        };
      case 'polite_past':
        return {
          kanji: `${kanjiStem}ました`,
          hiragana: `${hiraganaStem}ました`,
          romaji: `${romajiStem}mashita`,
          explanation: `For Ichidan verbs like ${verb.kanji}, drop the final "ru" to get the root stem (${kanjiStem}), then add the polite past suffix "ました" (mashita).`
        };
      case 'plain_negative':
        return {
          kanji: `${kanjiStem}ない`,
          hiragana: `${hiraganaStem}ない`,
          romaji: `${romajiStem}nai`,
          explanation: `For Ichidan verbs like ${verb.kanji}, drop the final "ru" to get the root stem (${kanjiStem}), then add the negative suffix "ない" (nai).`
        };
      case 'te_form':
        return {
          kanji: `${kanjiStem}て`,
          hiragana: `${hiraganaStem}て`,
          romaji: `${romajiStem}te`,
          explanation: `For Ichidan verbs like ${verb.kanji}, drop the final "ru" to get the root stem (${kanjiStem}), then add the conjunctive suffix "て" (te).`
        };
      case 'plain_past':
        return {
          kanji: `${kanjiStem}た`,
          hiragana: `${hiraganaStem}た`,
          romaji: `${romajiStem}ta`,
          explanation: `For Ichidan verbs like ${verb.kanji}, drop the final "ru" to get the root stem (${kanjiStem}), then add the plain past suffix "た" (ta).`
        };
      case 'potential':
        return {
          kanji: `${kanjiStem}られる`,
          hiragana: `${hiraganaStem}られる`,
          romaji: `${romajiStem}rareru`,
          explanation: `For Ichidan verbs like ${verb.kanji}, drop the final "ru" to get the root stem (${kanjiStem}), then add the potential suffix "られる" (rareru).`
        };
      case 'volitional':
        return {
          kanji: `${kanjiStem}よう`,
          hiragana: `${hiraganaStem}よう`,
          romaji: `${romajiStem}yō`,
          explanation: `For Ichidan verbs like ${verb.kanji}, drop the final "ru" to get the root stem (${kanjiStem}), then add the volitional suffix "よう" (yō).`
        };
    }
  }

  // --- Godan Verbs ---
  if (verb.group === 'Godan') {
    const kanjiStem = verb.kanji.slice(0, -1);
    const hiraganaStem = verb.hiragana.slice(0, -1);
    const lastChar = verb.hiragana.slice(-1);

    // Get romaji stem and last consonant
    let romajiStem = '';
    let lastConsonant = '';
    
    // Determine last romaji ending consonant
    // We can extract via lookups or standard rules
    if (verb.romaji.endsWith('tsu')) {
      romajiStem = verb.romaji.slice(0, -3);
      lastConsonant = 'tsu';
    } else if (verb.romaji.endsWith('gu') || verb.romaji.endsWith('su') || verb.romaji.endsWith('bu') || verb.romaji.endsWith('mu') || verb.romaji.endsWith('nu') || verb.romaji.endsWith('ku') || verb.romaji.endsWith('ru')) {
      romajiStem = verb.romaji.slice(0, -2);
      lastConsonant = verb.romaji.slice(-2);
    } else if (verb.romaji.endsWith('u')) {
      romajiStem = verb.romaji.slice(0, -1);
      lastConsonant = 'u';
    }

    // SPECIAL CASE: 行く / いく (iku - to go)
    if (verb.id === 'iku') {
      switch (type) {
        case 'polite_present':
          return {
            kanji: '行きます',
            hiragana: 'いきます',
            romaji: 'ikimasu',
            explanation: '行く (iku) conjugates with an i-sound shift: く (ku) turns into き (ki), then add ます (masu).'
          };
        case 'polite_past':
          return {
            kanji: '行きました',
            hiragana: 'いきました',
            romaji: 'ikimashita',
            explanation: '行く (iku) polite past format is 行きました (ikimashita).'
          };
        case 'plain_negative':
          return {
            kanji: '行かない',
            hiragana: 'いかない',
            romaji: 'ikanai',
            explanation: '行く (iku) negative form shifts ending tone く (ku) to column-A か (ka), adding ない (nai).'
          };
        case 'te_form':
          return {
            kanji: '行って',
            hiragana: 'いって',
            romaji: 'itte',
            explanation: 'IRREGULAR EXCEPTION: Although 行く ends in く (ku), it conjugates like a tsu/u/ru verb for Te-form, becoming 行っ (itt) + て (te) -> 行って (itte) instead of "iite".'
          };
        case 'plain_past':
          return {
            kanji: '行った',
            hiragana: 'いった',
            romaji: 'itta',
            explanation: 'IRREGULAR EXCEPTION: Similar to Te-form, the casual past form of 行く (iku) is 行った (itta) instead of "iita".'
          };
        case 'potential':
          return {
            kanji: '行ける',
            hiragana: 'いける',
            romaji: 'ikeru',
            explanation: '行く (iku) potential form shifts the dictionary ending く (ku) to matching column-E け (ke), adding る (ru).'
          };
        case 'volitional':
          return {
            kanji: '行こう',
            hiragana: 'いこう',
            romaji: 'ikō',
            explanation: '行く (iku) volitional suggestion form shifts dictionary く (ku) to column-O こ (ko), adding う (u).'
          };
      }
    }

    // General Godan Verb Mappings
    switch (type) {
      case 'polite_present': {
        const iMap: { [key: string]: { h: string; r: string } } = {
          う: { h: 'い', r: 'i' },
          く: { h: 'き', r: 'ki' },
          ぐ: { h: 'ぎ', r: 'gi' },
          す: { h: 'し', r: 'shi' },
          つ: { h: 'ち', r: 'chi' },
          ぬ: { h: 'に', r: 'ni' },
          ぶ: { h: 'び', r: 'bi' },
          む: { h: 'み', r: 'mi' },
          る: { h: 'り', r: 'ri' }
        };
        const item = iMap[lastChar] || { h: 'い', r: 'i' };
        return {
          kanji: `${kanjiStem}${item.h}ます`,
          hiragana: `${hiraganaStem}${item.h}ます`,
          romaji: `${romajiStem}${item.r}masu`,
          explanation: `Godan verb polite present form: shift the final dictionary syllable (${lastChar}) of the basic form to its corresponding "i-vowel" level (${item.h}), then append "ます" (masu).`
        };
      }

      case 'polite_past': {
        const iMap: { [key: string]: { h: string; r: string } } = {
          う: { h: 'い', r: 'i' },
          く: { h: 'き', r: 'ki' },
          ぐ: { h: 'ぎ', r: 'gi' },
          す: { h: 'し', r: 'shi' },
          つ: { h: 'ち', r: 'chi' },
          ぬ: { h: 'に', r: 'ni' },
          ぶ: { h: 'び', r: 'bi' },
          む: { h: 'み', r: 'mi' },
          る: { h: 'り', r: 'ri' }
        };
        const item = iMap[lastChar] || { h: 'い', r: 'i' };
        return {
          kanji: `${kanjiStem}${item.h}ました`,
          hiragana: `${hiraganaStem}${item.h}ました`,
          romaji: `${romajiStem}${item.r}mashita`,
          explanation: `Godan verb polite past form: shift the final dictionary vowel (${lastChar}) to its "i-vowel" level (${item.h}), then add the polite past suffix "ました" (mashita).`
        };
      }

      case 'plain_negative': {
        const aMap: { [key: string]: { h: string; r: string } } = {
          う: { h: 'わ', r: 'wa' }, // Special shift for plain 'u' ending
          く: { h: 'か', r: 'ka' },
          ぐ: { h: 'が', r: 'ga' },
          す: { h: 'さ', r: 'sa' },
          つ: { h: 'た', r: 'ta' },
          ぬ: { h: 'な', r: 'na' },
          ぶ: { h: 'ば', r: 'ba' },
          む: { h: 'ま', r: 'ma' },
          る: { h: 'ら', r: 'ra' }
        };
        const item = aMap[lastChar] || { h: 'あ', r: 'a' };
        return {
          kanji: `${kanjiStem}${item.h}ない`,
          hiragana: `${hiraganaStem}${item.h}ない`,
          romaji: `${romajiStem}${item.r}nai`,
          explanation: `Godan verb plain negative: shift the final dictionary syllable (${lastChar}) to its matching "a-vowel" level (${item.h}), and add "ない" (nai). Note that "う" (u) shifts to "わ" (wa).`
        };
      }

      case 'te_form': {
        let teSuffix = '';
        let romajiTeSuffix = '';
        let rawStemChangeRule = '';

        if (['う', 'つ', 'る'].includes(lastChar)) {
          teSuffix = 'って';
          romajiTeSuffix = 'tte';
          rawStemChangeRule = 'Verbs ending in う, つ, or る convert their trailing syllable into "って" (tte).';
        } else if (['む', 'ぶ', 'ぬ'].includes(lastChar)) {
          teSuffix = 'んで';
          romajiTeSuffix = 'nde';
          rawStemChangeRule = 'Verbs ending in む, ぶ, or ぬ convert their trailing syllable into "んで" (nde).';
        } else if (lastChar === 'く') {
          teSuffix = 'いて';
          romajiTeSuffix = 'ite';
          rawStemChangeRule = 'Verbs ending in く convert their trailing syllable into "いて" (ite).';
        } else if (lastChar === 'ぐ') {
          teSuffix = 'いで';
          romajiTeSuffix = 'ide';
          rawStemChangeRule = 'Verbs ending in ぐ convert their trailing syllable into "いで" (ide).';
        } else if (lastChar === 'す') {
          teSuffix = 'して';
          romajiTeSuffix = 'shite';
          rawStemChangeRule = 'Verbs ending in す convert their trailing syllable into "して" (shite).';
        }

        return {
          kanji: `${kanjiStem}${teSuffix}`,
          hiragana: `${hiraganaStem}${teSuffix}`,
          romaji: `${romajiStem}${romajiTeSuffix}`,
          explanation: `Godan verb Te-form rules: ${rawStemChangeRule}`
        };
      }

      case 'plain_past': {
        let taSuffix = '';
        let romajiTaSuffix = '';
        let rawStemChangeRule = '';

        if (['う', 'つ', 'る'].includes(lastChar)) {
          taSuffix = 'った';
          romajiTaSuffix = 'atta'; // let's be careful about absolute replacement
          if (lastChar === 'う') romajiTaSuffix = 'tte'; // wait, for romaji it's root + tta/tta, let's keep consistency:
          // kaur -> kau -> katte/katta, so stem was 'ka' + 'tta' -> 'katta'
          romajiTaSuffix = 'tta';
          rawStemChangeRule = 'Verbs ending in う, つ, or る convert their trailing syllable into "った" (tta).';
        } else if (['む', 'ぶ', 'ぬ'].includes(lastChar)) {
          taSuffix = 'んだ';
          romajiTaSuffix = 'nda';
          rawStemChangeRule = 'Verbs ending in む, ぶ, or ぬ convert their trailing syllable into "んだ" (nda).';
        } else if (lastChar === 'く') {
          taSuffix = 'いた';
          romajiTaSuffix = 'ita';
          rawStemChangeRule = 'Verbs ending in く convert their trailing syllable into "いた" (ita).';
        } else if (lastChar === 'ぐ') {
          taSuffix = 'いだ';
          romajiTaSuffix = 'ida';
          rawStemChangeRule = 'Verbs ending in ぐ convert their trailing syllable into "いだ" (ida).';
        } else if (lastChar === 'す') {
          taSuffix = 'した';
          romajiTaSuffix = 'shita';
          rawStemChangeRule = 'Verbs ending in す convert their trailing syllable into "した" (shita).';
        }

        return {
          kanji: `${kanjiStem}${taSuffix}`,
          hiragana: `${hiraganaStem}${taSuffix}`,
          romaji: `${romajiStem}${romajiTaSuffix}`,
          explanation: `Godan verb standard plain past (Ta-form) matches its Te-form changes replacing the final tone with "かった" (tta) or "んだ" (nda), etc: ${rawStemChangeRule}`
        };
      }

      case 'potential': {
        const eMap: { [key: string]: { h: string; r: string } } = {
          う: { h: 'え', r: 'e' },
          く: { h: 'け', r: 'ke' },
          ぐ: { h: 'げ', r: 'ge' },
          す: { h: 'せ', r: 'se' },
          つ: { h: 'て', r: 'te' },
          ぬ: { h: 'ね', r: 'ne' },
          ぶ: { h: 'べ', r: 'be' },
          む: { h: 'め', r: 'me' },
          る: { h: 'れ', r: 're' }
        };
        const item = eMap[lastChar] || { h: 'え', r: 'e' };
        return {
          kanji: `${kanjiStem}${item.h}る`,
          hiragana: `${hiraganaStem}${item.h}る`,
          romaji: `${romajiStem}${item.r}ru`,
          explanation: `Godan potential form: shift the final dictionary syllable (${lastChar}) to its corresponding "e-vowel" row syllable (${item.h}), and add "る" (ru). This represents capability ("can do").`
        };
      }

      case 'volitional': {
        const oMap: { [key: string]: { h: string; r: string } } = {
          う: { h: 'お', r: 'o' },
          く: { h: 'こ', r: 'ko' },
          ぐ: { h: 'ご', r: 'go' },
          す: { h: 'そ', r: 'so' },
          つ: { h: 'と', r: 'to' },
          ぬ: { h: 'の', r: 'no' },
          ぶ: { h: 'ぼ', r: 'bo' },
          む: { h: 'も', r: 'mo' },
          る: { h: 'ろ', r: 'ro' }
        };
        const item = oMap[lastChar] || { h: 'お', r: 'o' };
        return {
          kanji: `${kanjiStem}${item.h}う`,
          hiragana: `${hiraganaStem}${item.h}う`,
          romaji: `${romajiStem}${item.r}ō`,
          explanation: `Godan volitional form: shift the final syllable (${lastChar}) to its "o-vowel" level (${item.h}) and add the elongated suffix sound "う" (u) or "ō" in Romaji.`
        };
      }
    }
  }

  // Fallback
  return {
    kanji: verb.kanji,
    hiragana: verb.hiragana,
    romaji: verb.romaji,
    explanation: 'Basic dictionary version.'
  };
}

// In writing correct hiragana for 行く polite past "ikimashita", let's make sure it's きました/いきました. 
// Ah, above I had:
// hiragana: 'いきますした' -> Typo! It should be `いきました`. Let's fix that inline in the code directly.
// Let's make sure the returned hiragana for polite past of 行く is 'いきました'! Yes, I see that. Let's write the file correctly.
