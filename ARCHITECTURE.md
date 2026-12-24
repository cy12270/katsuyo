# Katsuyō study architecture

## What changed

Previously App.tsx built both question sets, and QuizQuestion required a verb, three written forms of the answer and a conjugation type. The review scheduler keys every item by verb and conjugation. Those constraints still suit typed verb drills.

- src/verbQuiz.ts builds the typed drills from the existing verb engine, sentence bank and daily schedule.
- src/grammar.ts owns the level catalog and pure question generator. Each entry supplies both the note and the quiz prompt. The generator samples without replacement and draws distractors from the same level, even when a search matches just one note.
- src/GrammarStudy.tsx owns filtering, reading, answering and feedback. Leaving a session discards incomplete grammar results.
- src/App.tsx owns navigation, completed-session totals, streaks and the shared summary. Only submitted verb answers update the spaced repetition schedule. Existing browser storage keys are unchanged.

## Adding material

Edit JSON in `src/data/`. Vite bundles these files at build time. Rebuild to publish edits.

- Add notes to `grammar/N5.json` through `grammar/N1.json`. Supply formation, meaning, example and translation. Mark one expression in the example with square brackets. Keep formations unique and use distinct functions within a level. Review distractors in context.
- Add dictionary entries to `verbs.json` and reference their IDs in `sentences.json`. Keep IDs stable for review history.
- Edit form labels and examples in `conjugations.json`. Regular suffixes and explanation templates live in `rules.json`. The engine substitutes {verb} and {stem}. Complete verb-specific forms in `overrides.json` take precedence.
- Edit keyboard rows in `hiragana.json`.

Run `node --import tsx --test quiz.test.ts`, `npm run lint` and `npm run build`. Also check a single search match, empty search results, quitting mid-session and finishing a short session after a ten-question verb quiz in a browser.

## Coverage and next steps

The initial library tests recognition in context. Level assignments are editorial estimates. The [JLPT guidebook, Q7](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf#page=10) explains why there is no published exhaustive checklist. Choose a reference syllabus and track gaps against that edition before claiming complete coverage.

Before adding more examples per point, give each topic a stable ID and move examples into an array. Use those IDs for any future grammar review history in a separate store. Add sentence ordering and passage questions as separate question types. Keep their grading local and report completed results to the shared summary.

The largest remaining UI dependency is the typed verb session in App.tsx. Extract its keyboard, answer evaluation and feedback together before changing input behavior. The current answer comparison is repeated in the feedback markup.
