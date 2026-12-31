# Katsuyō Traditional Chinese terminology report

The site uses **繁體中文** (`zh-Hant`) with Taiwan-style vocabulary and punctuation. The writing addresses a learner directly. Short labels name an action, and explanations show how to apply it to a Japanese example.

Select **繁體中文** in the header or under **Settings → Language**. English remains the default. The browser remembers the language alongside the other preferences. Both versions use the same links, bookmarks, scores and review schedule.

## What was translated

| Area | Coverage |
| --- | --- |
| Site | Navigation, settings, search, empty states, progress, quiz instructions, feedback and accessibility labels |
| Grammar | 276 topics from N5 to N1, 552 example translations, 22 unit titles, 228 common-mistake notes and 179 comparison tips |
| Verbs | 16 dictionary entries, seven forms, explanations for 112 verb–form combinations and 12 sentence questions |
| Memorisation | Five activities, including the six pairs of verbs with matching kana readings |

Japanese spelling, readings, highlighted expressions, gap choices, rōmaji and pitch diagrams stay in Japanese study notation. The name **Katsuyō**, the **JLPT** levels and the dictionary abbreviation **OJAD** stay recognizable in both versions.

## Navigation and practice

| English | Traditional Chinese | Reason |
| --- | --- | --- |
| Home · Learn · Practice | 首頁 · 學習 · 練習 | Short labels fit the mobile navigation. 學習 opens the guides and 練習 starts practice. |
| Review · Progress · Settings | 複習 · 進度 · 設定 | 複習 refers to returning to material on a schedule. 進度 covers both results and study history. |
| Grammar notes · Verb library | 文法筆記 · 動詞庫 | 文法 matches the wording of the lessons. 動詞庫 signals a searchable collection. |
| Study & compare · Key difference | 學習與比較 · 主要差異 | The first opens a guide where the learner can add a second topic. The second names the contrast between them. |
| Save · Saved · Bookmarks | 加入書籤 · 已加入書籤 · 書籤 | The action and its result use the same noun as the filter. |
| Quiz · Fill the gap · Sentences | 測驗 · 填空練習 · 句子填空 | 填空練習 asks learners to choose a reading. 句子填空 asks them to type the missing verb. |
| Day streak · Accuracy · Reviews due | 連續學習天數 · 答對率 · 待複習 | These identify what the three dashboard numbers count. |
| Memorisation · Conjugation ladder | 記憶練習 · 動詞變化闖關 | 闖關 describes moving through seven forms one step at a time. |
| て-form chant · Reverse conjugation | て形口訣 · 反推辭書形 | 口訣 describes the spoken mnemonic. 反推辭書形 tells the learner what to recover. |

## Grammar and pronunciation

| Source term | Traditional Chinese | Reason |
| --- | --- | --- |
| Conjugation | 動詞變化 | This names the operation learners perform on a verb. The Japanese brand 活 remains in the logo. |
| Godan · Ichidan · Irregular | 五段動詞 · 一段動詞 · 不規則動詞 | The first two names connect the lessons to the vowel chart. Group numbers remain visible in the guide. |
| Dictionary form · Plain form | 辭書形 · 普通形 | 辭書形 is the lookup form. 普通形 also covers forms such as 食べない and 食べた. |
| Polite Present · Polite Past | 禮貌形（非過去） · 禮貌形（過去） | ます covers habits and future plans. ました marks the corresponding past form. |
| Plain Negative · Plain Past | 普通形（否定） · 普通形（過去） | The guide pairs each label with its Japanese marker, ない形 or た形. |
| Te-form · Potential · Volitional | て形 · 可能形 · 意向形 | These retain the labels learners encounter in Japanese. The notes explain how the intent in 意向形 can also be an invitation. |
| Stem · Ending · Sound change | 詞幹 · 詞尾 · 音變 | For a ます-stem, the recipe ます形去掉 ます gives an operation a beginner can follow. |
| Topic · Subject · Object · Particle | 主題 · 主詞 · 受詞 · 助詞 | Keeping 主題 distinct from 主詞 helps explain は and が. |
| い-adjective · な-adjective | い形容詞 · な形容詞 | The kana show the pattern a learner should look for before a noun. |
| Honorific · Humble language | 尊敬語 · 謙讓語 | The distinction identifies whose action is being described and who receives respect. |
| Furigana · Kana · Rōmaji | 振假名 · 假名 · 羅馬字 | 振假名 means the reading above kanji. 假名 and 羅馬字 name input systems. |
| Pitch accent · Mora | 高低重音 · 拍 | 高低 points to changes in pitch. Each dot in the diagram counts as one 拍, including っ and ん. |
| Pitch Accent Minimal Pairs | 同音動詞的重音比較 | The activity compares verbs written with the same kana. It also includes 要る and 居る, whose dictionary forms have the same pitch. |

## Examples of editorial choices

- In [N5 lesson 1](src/data/zh-Hant/grammar/N5.json), the English note discusses the article “a”. The Chinese note shows when the topic can be omitted. 「学生です」can mean「我是學生」when the speaker is already understood.
- In [N4 lesson 4–7](src/data/zh-Hant/grammar/N4.json),「我一直遵守自己訂的規矩，每天都寫日記。」makes the ongoing habit in 書くことにしている clear. The alternative 書くことにした describes the decision.
- For ている, the two labels **動作進行中** and **結果狀態** distinguish an action in progress from the state left by a completed change. That distinction matters when the same Japanese pattern appears in two quiz options.

## Verification

The automated checks cover every lesson, example, unit and comparison, distinct Chinese quiz meanings within each level, the seven verb forms, sentence translations and memory challenges. Browser checks cover switching and reloading, Chinese and rōmaji search, bookmarks, practice, score retention and mobile layouts. These checks establish coverage and behavior. The terminology is an editorial choice for this site.
