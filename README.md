# Katsuyō

Katsuyō is a browser-based Japanese study app built with React, TypeScript, Vite and Tailwind CSS. Study grammar by approximate JLPT level, look up verb forms and practise with multiple-choice or typed answers.

## Run locally

Use Node.js 22.12+ and npm. No API key or backend is required.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Run `npm test` for the study logic, `npm run lint` for TypeScript checks and `npm run build` for a production build in `dist/`.

## Roadmap

| Phase | Focus | Scope |
| --- | --- | --- |
| 1 | Foundation | Responsive navigation, reusable study controls, stable content IDs and local settings |
| 2 | Grammar learning | Detailed notes, additional examples, furigana, bookmarks and side-by-side comparisons |
| 3 | Quiz experience | Custom sets, gap fills, sentence ordering, transformations and explanations for distractors |
| 4 | Personalised review | Mistake notebook, grammar scheduling, mastery history and daily study plans |
| 5 | Content expansion | Map coverage to a reference syllabus, expand grammar, add vocabulary, kanji and reading passages |
| 6 | Advanced practice | Listening, timed mock exams, offline study and optional cross-device sync |

## Phase 1

- **Home** shows the selected level, current streak, quiz totals and verb reviews due.
- **Learn** opens grammar notes or the verb library. Search and filter either collection. A grammar quiz uses the current selection.
- **Practice** offers grammar recognition, typed conjugation and sentence completion. The conjugation drill prioritises scheduled reviews, then unseen forms.
- **Review** practises only due verb forms. **Progress** shows completed-quiz totals and the verb schedule.
- **Settings** saves a target level, question limit, Japanese text size and keyboard preference in this browser. Shorter question pools produce shorter sessions.

Navigation uses URL fragments so links work on static hosting. Quiz sessions are temporary. Leaving a quiz discards the unfinished score. Submitted verb answers update the review schedule immediately. Settings, totals and scheduling data stay in local storage on this device.

## Content and development

The initial library includes 80 grammar points across N5–N1. Levels are study guidance. See [architecture and authoring](ARCHITECTURE.md) for the JSON formats and coverage caveats.

Keep IDs stable across edits, reordering and changes of level. Grammar notes carry explicit IDs in `src/data/grammar/`. Grammar questions reference the note ID, sentence questions use the sentence ID and verb questions combine the verb ID with the form type. Add IDs for future content before linking it to user history.
