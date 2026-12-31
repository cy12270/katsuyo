# Katsuyō

Katsuyō is a browser-based Japanese study app built with React, TypeScript, Vite and Tailwind CSS. Study grammar by approximate JLPT level, look up verb forms and practise with multiple-choice or typed answers.

## Language

Select **繁體中文** in the header or under **Settings → Language** to study in Traditional Chinese. Select **English** to switch back. The browser remembers your choice. Both languages share the same lesson links, bookmarks and progress. See the [Traditional Chinese terminology report](TRADITIONAL_CHINESE.md) for the glossary and translation decisions.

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
| 1 | Foundation · complete | Responsive navigation, reusable study controls, stable content IDs and local settings |
| 2 | Grammar learning · implemented | Detailed notes, additional examples, furigana, bookmarks and side-by-side comparisons |
| 3 | Quiz experience | Custom sets, gap fills, sentence ordering, transformations and explanations for distractors |
| 4 | Personalised review | Mistake notebook, grammar scheduling, mastery history and daily study plans |
| 5 | Content expansion | Map coverage to a reference syllabus, expand grammar, add vocabulary, kanji and reading passages |
| 6 | Advanced practice | Listening, timed mock exams, offline study and optional cross-device sync |

## Phase 1 · Foundation

- **Home** shows the selected level, current streak, quiz totals and verb reviews due.
- **Learn** opens grammar notes, the verb library or the interactive conjugation guide. Search and filter either collection. A grammar quiz uses the current selection.
- **Practice** offers grammar recognition, typed conjugation and sentence completion. The conjugation drill prioritises scheduled reviews, then unseen forms.
- **Review** practises only due verb forms. **Progress** shows completed-quiz totals and the verb schedule.
- **Settings** saves a target level, question limit, Japanese text size and keyboard preference in this browser. Shorter question pools produce shorter sessions.

Navigation uses URL fragments so links work on static hosting. Quiz sessions are temporary. Leaving a quiz discards the unfinished score. Submitted verb answers update the review schedule immediately. Settings, totals and scheduling data stay in local storage on this device.

## Verb conjugation

Open **Learn → Conjugation** (`#learn/conjugation`) and choose a target form. Each of the seven forms has a usage note and a translated sentence. Compare Godan and Ichidan examples with する and 来る. Change either example to see how the ending works with a different verb. The て-form and plain past show sound changes, including the exception for 行く.

**Practise this form** starts a typed quiz for the selected form across the full verb library, even when reviews are up to date. Each verb appears at most once per session, up to the question limit. Answers update the usual review schedule.

## Memorisation

Under **Learn → Memorisation** (`#learn/memorisation`), choose one of four activities.

- **Vowel chart** shows the dictionary form of a Godan verb in the U column. Choose a vowel to see the sound shift, suffix, conjugated form and meaning. **Test my vowel shifts** opens a short quiz.
- **て-form chant** plays the five Godan ending patterns and the exception 行く → 行って. Select a row to repeat it. Speech uses a Japanese voice available to the browser. Without one, the rows light up in sequence for reading aloud. **Test my recall** hides the answers.
- **Conjugation ladder** covers all seven forms of one verb. Type in rōmaji, kana or kanji, or reveal a form. Retry missed and revealed steps after finishing.
- **Memory challenges** offers five-question rounds on verb groups, vowel shifts and reverse conjugation. Each round includes feedback and a chance to retry misses.

These are self-study activities. Scores last for the current activity and leave the review schedule and quiz totals unchanged.

## Long vowels in rōmaji

The verb library and quiz feedback show long vowels with macrons. In quizzes and verb search, use either the displayed spelling or the spelling you would type on a kana keyboard. For example, both `kakō` and `kakou` give かこう. Keep the vowel length when typing.

| Kana | Display | Keyboard |
| --- | --- | --- |
| おかあさん | okāsan | okaasan |
| おにいさん | oniisan | oniisan |
| くうき | kūki | kuuki |
| おねえさん | onēsan | oneesan |
| せんせい | sensei | sensei |
| おおきい | ōkii | ookii |
| とうきょう | tōkyō | toukyou |
| コーヒー | kōhī | ko-hi- |

## Phase 2 · Grammar learning

Open **Learn → Grammar** to explore 276 grammar guides across N5–N1. Each guide includes the formation, meaning, a usage note and two translated examples. Search includes both sentences, their readings, translations and usage notes. In Traditional Chinese, you can also search the original English text.

1. Choose **Study & compare** on a card to open its guide. Use **Quiz this topic** for a single question.
2. Turn **Furigana** on to show readings above kanji in grammar examples and quizzes. You can also change this under **Settings**. It starts off for existing and new learners.
3. Choose **Save** to bookmark a topic. **Bookmarks** opens saved notes across all levels. Narrow them with a level or search term, then choose **Quiz this selection**. Choose **Saved** to remove a bookmark.
4. Select a second topic in the guide to compare any pair. On smaller screens the guides stack vertically. The suggested pairs also explain the key difference. **Quiz both topics** asks one question per topic.

Choose **N5** or open `#learn/n5` for 10 units of 10 lessons. If you know the kana, start with simple sentences and questions (units 1–2), then study particles and places (3–4), adjectives and comparisons (5–6), verb groups and conjugation (7–8), and everyday requests and conversations (9–10). Open `#learn/n5/8` to practise plain forms and the て-form.

Choose **N4** or open `#learn/n4` to browse 12 units, including conditional expressions at `#learn/n4/5`. Both N5 and N4 support searching across a level or within a unit. Each lesson adds rōmaji, a common mistake and a suggested comparison. **Quiz this unit** tests meaning in context. **Fill the gap** asks which of two kana readings completes a translated sentence. Both use your question limit. You can also practise a single lesson, a comparison or a filtered selection.

For example, open `#learn/grammar-0001/grammar-0002` after the site URL to compare は and が. Guide links can be shared. Bookmarks stay in this browser. Restoring default preferences leaves bookmarks and progress intact.

Grammar practice samples one example per selected topic, up to the question limit. Feedback repeats the exact example and explains the usage. The example can change between sessions.

## Content and development

The library includes 100 N5 lessons, 128 N4 lessons and 16 guides at each of the other three levels. Levels are study guidance. See [architecture and authoring](ARCHITECTURE.md) for the JSON formats and coverage caveats.

Keep IDs stable across edits, reordering and changes of level. Grammar notes carry explicit IDs in `src/data/grammar/`. Grammar questions reference the note ID, sentence questions use the sentence ID and verb questions combine the verb ID with the form type. Add IDs for future content before linking it to user history.
