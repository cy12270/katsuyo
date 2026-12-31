# Katsuyō study architecture

## What changed

Previously App.tsx built both question sets, and QuizQuestion required a verb, three written forms of the answer and a conjugation type. The review scheduler keys every item by verb and conjugation. Those constraints still suit typed verb drills.

- src/verbQuiz.ts builds the typed drills from the existing verb engine, sentence bank and daily schedule.
- src/grammar.ts owns the level catalog and pure question generator. Each entry supplies both the note and the quiz prompt. The generator samples without replacement and draws distractors from the same level, even when a search matches just one note.
- src/GrammarStudy.tsx handles search, filtering and the two libraries. src/Quiz.tsx presents both question types in one session and reports a list of scores.
- src/Memorisation.tsx selects the activity under #learn/memorisation. src/memoryPractice.ts prepares examples and practice rounds. src/verbPatterns.ts shares Godan sound patterns with the conjugation guide. src/KanaInput.tsx handles typing for both the ladder and scheduled quizzes.
- src/App.tsx manages hash navigation, preferences and session completion. src/Dashboard.tsx renders the home, practice, review and progress views. src/Controls.tsx supplies shared controls.
- src/srs.ts updates verb scheduling on submission and totals at completion. The existing browser keys are unchanged. Preferences use katsuyo.preferences.v1.

## Languages

The `locale` preference defaults to `en` for new and existing learners. The header and Settings both update it. `src/i18n.ts` provides the selected language to React components. Add interface labels and whole-sentence formatters in both dictionaries in `src/messages.ts`. The English dictionary defines the TypeScript shape.

Keep Japanese text and quiz data in the original files. `src/studyText.ts` joins the translated prose in `src/data/zh-Hant/` to the active content for display. Use topic and example IDs for lessons, the ordered IDs joined by `/` for comparisons, verb and sentence IDs for their entries, and form types for conjugations. The unit arrays follow unit number order. A minimal pair uses its first verb ID and two translations in verb order.

When adding content, include the corresponding Traditional Chinese entries and check the [terminology report](TRADITIONAL_CHINESE.md). Run `npm test` to check translation coverage, distinct answer meanings and preservation of the Japanese examples.

## Adding material

Edit JSON in `src/data/`. Vite bundles these files at build time. Rebuild to publish edits.

- Add notes to `grammar/N5.json` through `grammar/N1.json`. Supply a permanent ID, formation, meaning, usage and an examples array. Each example has a unique permanent ID, text and translation. Put square brackets around the focus and kana in braces immediately after each kanji group, as in `私{わたし}[は]学生{がくせい}です。`. Keep okurigana outside the braces. The parser builds both plain and kana search strings.
- N5 and N4 unit names live in `grammar/N5Units.json` and `grammar/N4Units.json`. Each lesson at these levels has a one-based `unit` and a `mistake` note. Keep lesson IDs stable when moving content. Assign each example a sentence-level `romaji` reading, including spoken particles and word boundaries. Add a kana `distractor` to one example per lesson for gap practice. Its correct answer comes from the highlighted reading. Check that only one choice matches the translation. Each lesson needs a comparison with another lesson at the same level. Set `quizOnFormation` for questions about how to build a form. Include at least four such lessons per participating unit so the choices can all test formation.
- Add a pair of topic IDs and a tip to `grammar/comparisons.json` to suggest a comparison in both directions. URL fragments use the topic IDs. The bookmark list lives in `katsuyo.grammar.bookmarks.v1` separately from preferences and scores.
- Add dictionary entries with English infinitive and past meanings (`meaning` and `pastMeaning`) to `verbs.json` and reference their IDs in `sentences.json`. Keep IDs stable for review history.
- Edit form labels, usage notes and translated examples in `conjugations.json`. The guide uses the grammar example syntax for highlighting and furigana. Regular suffixes and explanation templates live in `rules.json`. The engine substitutes {verb} and {stem}. Complete verb-specific forms in `overrides.json` take precedence. Supply kana readings and suffixes once. `src/romaji.ts` derives the displayed and keyboard spellings from kana. The engine romanizes the stem and ending separately so a vowel at the start of an ending does not lengthen the stem.
- Edit keyboard rows in `hiragana.json`.

Run `node --import tsx --test quiz.test.ts`, `npm run lint` and `npm run build`. Also check a single search match, empty search results, quitting mid-session and finishing a short session after a ten-question verb quiz in a browser.

## Tokyo pitch accents

`src/pitchAccent.ts` stores one drop position per verb and form. A value of zero means no drop. Other numbers identify the last high mora before the fall. Index by verb ID and form because 帰る and 買える are both read かえる but have different accents. The diagrams show one citation pattern per reading. Sentence intonation and regional variation are outside this model.

- For all 16 verbs, the dictionary, ます, て, た, ない, potential and volitional readings and drops were checked against the [OJAD word table](https://www.gavo.t.u-tokyo.ac.jp/ojad/search/index/display:print/limit:50/word:書く%20行く%20飲む%20話す%20待つ%20泳ぐ%20遊ぶ%20買う%20帰る%20死ぬ%20食べる%20見る%20開ける%20起きる%20する%20来る). To repeat the check, match the full headword and kana, then count morae through the accent mark. Keep っ, ん and long vowels in the count.
- OJAD's word table omits ました. The [University of Tokyo OJAD workshop, 動詞のアクセント](https://www.gavo.t.u-tokyo.ac.jp/~mine/japanese/acoustics/OJAD_Edinburgh_1up_light.pdf#page=20) places the drop after ま in both ます and ました across verb accent classes. The two forms share a drop position.
- Add a row and update the reference tests in `quiz.test.ts` when adding a verb. The app draws diagrams locally and makes no dictionary requests.

### Pitch Accent Minimal Pairs

`#learn/memorisation/minimal-pairs` uses the same conjugation and pitch functions as the library. The extra verbs in `src/minimalPairs.ts` stay outside the main review pool. Each pair shares a dictionary reading. A practice round tests both verbs once if their dictionary drops differ. The いる pair has identical pitch, so it appears only in the comparison view.

The [OJAD comparison entries](https://www.gavo.t.u-tokyo.ac.jp/ojad/search/index/display:print/limit:50/word:帰る%20変える%20切る%20着る%20練る%20寝る%20買う%20飼う%20減る%20経る%20要る%20居る) omit the potential for 減る, 経る and 要る. These use `null` so the activity leaves those cells unlisted. For 居る, use the いる entry paired with 居ます.

## Coverage and next steps

The initial library tests recognition in context. Level assignments are editorial estimates. The [JLPT guidebook, Q7](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf#page=10) explains why there is no published exhaustive checklist. Choose a reference syllabus and track gaps against that edition before claiming complete coverage.

For new examples, preserve the topic ID and assign a new example ID. Keep future grammar history independent of verb scheduling.
