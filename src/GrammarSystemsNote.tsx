import { JapaneseText } from './GrammarNote';

const forms = [
  ['書{か}か', '未然形{みぜんけい}', 'ない', 'ない形{けい}', 'Plain negative'],
  ['書{か}き', '連用形{れんようけい}', 'ます', 'ます形{けい}', 'Polite non-past'],
  ['書{か}い', '連用形{れんようけい}', 'て', 'て形{けい}', 'Te-form'],
  ['書{か}い', '連用形{れんようけい}', 'た', 'た形{けい}', 'Plain past'],
  ['書{か}こ', '未然形{みぜんけい}', 'う', '意向形{いこうけい}', 'Volitional'],
];

export function GrammarSystemsNote() {
  return <article className="panel space-y-6 leading-relaxed">
    <div className="space-y-2">
      <p className="eyebrow">Study note</p>
      <h2>Why do Japanese textbooks give different names to verb forms?</h2>
      <p>Look at the request below. Where does the verb end?</p>
      <div className="rounded-xl bg-teal-50 px-5 py-4">
        <p className="text-xl"><JapaneseText>{'名前{なまえ}を'}</JapaneseText><mark><JapaneseText>{'書{か}いて'}</JapaneseText></mark><JapaneseText>ください。</JapaneseText></p>
        <p className="text-sm text-slate-600">Please write your name.</p>
      </div>
    </div>

    <div className="grid gap-5 md:grid-cols-2">
      <section className="space-y-2">
        <h3 className="font-semibold text-teal-800"><JapaneseText>{'学校文法{がっこうぶんぽう}'}</JapaneseText> · School grammar</h3>
        <p>In Japan’s <JapaneseText>{'国語{こくご}'}</JapaneseText> classes, students who already speak Japanese learn to identify the parts of a sentence and explain how they fit together.</p>
        <p className="text-xl"><JapaneseText>{'書{か}い + て'}</JapaneseText></p>
        <p>The verb part is <JapaneseText>{'書{か}い'}</JapaneseText>, a form called <JapaneseText>{'連用形{れんようけい}'}</JapaneseText>.
          The connecting particle <JapaneseText>て</JapaneseText> links it to the next word.</p>
      </section>
      <section className="space-y-2">
        <h3 className="font-semibold text-teal-800"><JapaneseText>{'教育文法{きょういくぶんぽう}'}</JapaneseText> · Learner grammar</h3>
        <p>Teachers of Japanese as a second language often teach a whole form you can reuse in a sentence pattern. Katsuyō follows this approach, called <JapaneseText>{'日本語教育文法{にほんごきょういくぶんぽう}'}</JapaneseText>.</p>
        <p className="text-xl"><JapaneseText>{'書{か}いて + ください'}</JapaneseText></p>
        <p>Learn <JapaneseText>{'書{か}いて'}</JapaneseText> as the <JapaneseText>{'て形{けい}'}</JapaneseText> (te-form)
          of <JapaneseText>{'書{か}く'}</JapaneseText> and add <JapaneseText>ください</JapaneseText> to make a polite request.</p>
      </section>
    </div>

    <section className="space-y-3">
      <h3 className="font-semibold">Five ways to use <JapaneseText>{'書{か}く'}</JapaneseText> (to write)</h3>
      <p>In the school grammar column, the label describes the part before the plus sign.
        In the learner grammar column, it describes the whole expression.</p>
      <table className="w-full table-fixed text-left">
        <thead className="bg-stone-50"><tr>
          <th scope="col" className="p-3">School grammar</th>
          <th scope="col" className="p-3">Learner grammar</th>
        </tr></thead>
        <tbody>{forms.map(([base, school, ending, learner, meaning]) =>
          <tr key={ending} className="border-b border-stone-200 align-top">
            <td className="p-3">
              <p className="text-lg"><JapaneseText>{base + ' + ' + ending}</JapaneseText></p>
              <JapaneseText>{school}</JapaneseText>
            </td>
            <td className="p-3">
              <p className="text-lg font-semibold text-teal-800"><JapaneseText>{base + ending}</JapaneseText></p>
              <JapaneseText>{learner}</JapaneseText> <span className="text-sm text-slate-600">{meaning}</span>
            </td>
          </tr>
        )}</tbody>
      </table>
      <p>Why do <JapaneseText>{'書{か}き'}</JapaneseText> and <JapaneseText>{'書{か}い'}</JapaneseText> share a label?
        For this verb, the <JapaneseText>{'連用形{れんようけい}'}</JapaneseText> changes sound before <JapaneseText>て</JapaneseText> and <JapaneseText>た</JapaneseText>.
        This sound change is called <JapaneseText>{'イ音便{おんびん}'}</JapaneseText>.</p>
    </section>

    <section className="space-y-2">
      <h3 className="font-semibold">How the verb groups line up</h3>
      <p>Many learner textbooks combine five school grammar classes into three groups.
        You’ll see these three names in the <a className="link" href="#verbs">verb library</a>.</p>
      <ul className="list-disc pl-5 space-y-1">
        <li><strong>Godan</strong> (Group 1) covers <JapaneseText>{'五段活用{ごだんかつよう}'}</JapaneseText>, as in <JapaneseText>{'書{か}く'}</JapaneseText>.</li>
        <li><strong>Ichidan</strong> (Group 2) combines <JapaneseText>{'上一段活用{かみいちだんかつよう}'}</JapaneseText> (<JapaneseText>{'見{み}る'}</JapaneseText>) and <JapaneseText>{'下一段活用{しもいちだんかつよう}'}</JapaneseText> (<JapaneseText>{'食{た}べる'}</JapaneseText>).</li>
        <li><strong>Irregular</strong> (Group 3) includes <JapaneseText>{'来{く}る'}</JapaneseText> (<JapaneseText>{'カ行変格活用{ぎょうへんかくかつよう}'}</JapaneseText>) and <JapaneseText>する</JapaneseText> (<JapaneseText>{'サ行変格活用{ぎょうへんかくかつよう}'}</JapaneseText>).</li>
      </ul>
    </section>

    <section className="space-y-2">
      <h3 className="font-semibold">What about adjectives?</h3>
      <p>In <JapaneseText>{'静{しず}かな町{まち}'}</JapaneseText> (“a quiet town”), school grammar treats <JapaneseText>{'静{しず}かな'}</JapaneseText> as a form of
        {' '}<JapaneseText>{'静{しず}かだ'}</JapaneseText>, a <JapaneseText>{'形容動詞{けいようどうし}'}</JapaneseText>.
        Our <a className="link" href="#learn/grammar-0015">な-adjective guide</a> starts with <JapaneseText>{'静{しず}か'}</JapaneseText> and shows you when to add <JapaneseText>な</JapaneseText> before a noun.</p>
    </section>

    <details className="rounded-xl bg-teal-50 p-4">
      <summary className="font-semibold">Quick check · What would you type for the plain negative of <JapaneseText>{'食{た}べる'}</JapaneseText>?</summary>
      <p className="mt-2">Type <strong><JapaneseText>{'食{た}べない'}</JapaneseText></strong>. Katsuyō asks for the complete learner form.
        In school grammar, <JapaneseText>{'食{た}べ'}</JapaneseText> is the <JapaneseText>{'未然形{みぜんけい}'}</JapaneseText> here and <JapaneseText>ない</JapaneseText> is a separate auxiliary.</p>
    </details>

    <footer className="border-t border-stone-200 pt-4 text-sm text-slate-600">
      Further reading in Japanese · <a className="link" href="https://kotoba.ninjal.ac.jp/qa/yokuaru/qa-168/">National Institute for Japanese Language and Linguistics</a>
      {' · '}<a className="link" href="https://www.senshu-u.ac.jp/School/nichigo/Letters/student/column_201711.html">Senshu University on the て-form</a>
      {' · '}<a className="link" href="https://www.pref.mie.lg.jp/common/content/000658892.pdf">Mie Prefecture’s comparison chart (PDF)</a>
    </footer>
  </article>;
}
