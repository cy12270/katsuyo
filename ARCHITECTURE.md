# Katsuyō study architecture

## What changed

Previously App.tsx built both question sets, and QuizQuestion required a verb, three written forms of the answer and a conjugation type. The review scheduler keys every item by verb and conjugation. Those constraints still suit typed verb drills.

- src/verbQuiz.ts builds the typed drills from the existing verb engine, sentence bank and daily schedule.
- src/grammar.ts owns the level catalog and pure question generator. Each entry supplies both the note and the quiz prompt. The generator samples without replacement and draws distractors from the same level, even when a search matches just one note.
- src/GrammarStudy.tsx handles search, filtering and the two libraries. src/Quiz.tsx presents both question types in one session and reports a list of scores.
- src/App.tsx manages hash navigation, preferences and session completion. src/Dashboard.tsx renders the home, practice, review and progress views. src/Controls.tsx supplies shared controls.
- src/srs.ts updates verb scheduling on submission and totals at completion. The existing browser keys are unchanged. Preferences use katsuyo.preferences.v1.

## Adding material

Edit JSON in `src/data/`. Vite bundles these files at build time. Rebuild to publish edits.

- Add notes to `grammar/N5.json` through `grammar/N1.json`. Supply a unique, permanent ID, formation, meaning, example and translation. Mark one expression in the example with square brackets. Keep formations unique and use distinct functions within a level. Review distractors in context.
- Add dictionary entries to `verbs.json` and reference their IDs in `sentences.json`. Keep IDs stable for review history.
- Edit form labels and examples in `conjugations.json`. Regular suffixes and explanation templates live in `rules.json`. The engine substitutes {verb} and {stem}. Complete verb-specific forms in `overrides.json` take precedence.
- Edit keyboard rows in `hiragana.json`.

Run `node --import tsx --test quiz.test.ts`, `npm run lint` and `npm run build`. Also check a single search match, empty search results, quitting mid-session and finishing a short session after a ten-question verb quiz in a browser.

## Coverage and next steps

The initial library tests recognition in context. Level assignments are editorial estimates. The [JLPT guidebook, Q7](https://www.jlpt.jp/e/reference/pdf/guidebook_s_e.pdf#page=10) explains why there is no published exhaustive checklist. Choose a reference syllabus and track gaps against that edition before claiming complete coverage.

For additional examples per grammar point, preserve the topic ID and give each example a separate ID. Keep future grammar history independent of verb scheduling.
