import { Pitch } from './Pitch';
import { useState } from 'react';
import { ArrowRight, PenLine } from 'lucide-react';
import { conjugate } from './conjugationEngine';
import { godanPatterns, meaning, rows } from './verbPatterns';
import overrides from './data/overrides.json';
import { CONJUGATION_INFOS, VERBS } from './data';
import { parseExample } from './grammar';
import { Example } from './GrammarNote';
import type { ConjugationType, Verb } from './types';

const godan = VERBS.filter(v => v.group === 'Godan');
const ichidan = VERBS.filter(v => v.group === 'Ichidan');
const irregular = VERBS.filter(v => v.group === 'Irregular');

function change(verb: Verb, type: ConjugationType, suffix: string) {
  const end = verb.hiragana.slice(-1);
  if (verb.group === 'Ichidan') return ['Drop る', 'Add ' + suffix];
  if (verb.group === 'Irregular') {
    if (suffix === 'できる') return ['する → できる', 'Special form'];
    return [verb.hiragana + ' → ' + suffix[0], 'Add ' + suffix.slice(1)];
  }
  if (type === 'te_form' || type === 'plain_past') {
    return [end + ' → ' + suffix, verb.id === 'iku' ? '行く exception' : 'Sound change'];
  }
  return [end + ' → ' + suffix[0], 'Add ' + suffix.slice(1)];
}

function GodanPattern({ verb, type, suffix }: { verb: Verb; type: ConjugationType; suffix: string }) {
  const end = verb.hiragana.slice(-1);
  if (type === 'te_form' || type === 'plain_past') {
    const patterns = godanPatterns(type);
    return <ul className="sound-changes" aria-label="Godan sound changes">
      {[...patterns].map(([sound, endings]) =>
        <li key={sound} aria-current={verb.id !== 'iku' && endings.includes(end)} lang="ja">
          {endings.join('・')} → {sound}
        </li>)}
      <li aria-current={verb.id === 'iku'} lang="ja">行く → {overrides.iku[type].kanji}</li>
    </ul>;
  }
  return <ol className="vowel-row" aria-label="Godan vowel shifts">
    {[...rows[end]].map((kana, index) =>
      <li key={kana} aria-current={kana === suffix[0]} className={kana === end ? 'original' : ''}>
        <span lang="ja">{kana}</span><span>{'aiueo'[index]}</span>
      </li>)}
  </ol>;
}

export function ConjugationFlow({ verb, type }: { verb: Verb; type: ConjugationType }) {
  const result = conjugate(verb, type);
  // Both irregular verbs change the stem reading, even when 来 stays in the spelling.
  const stem = verb.group === 'Irregular' ? '' : verb.kanji.slice(0, -1);
  const suffix = verb.group === 'Irregular' ? result.hiragana : result.hiragana.slice(verb.hiragana.length - 1);
  const [step, detail] = change(verb, type, suffix);
  return <div className="min-w-0">
    <div className="verb-flow">
      <div>
        <div className="jp" lang="ja">{stem}<span className="original">{verb.kanji.slice(stem.length)}</span></div>
        <div>{verb.romaji}</div>
        <Pitch verb={verb} />
        <div className="text-slate-600">{verb.meaning}</div>
      </div>
      <div className="verb-change">
        <strong>{step}</strong>
        <div aria-hidden className="verb-arrow"><ArrowRight size={18} /></div>
        <span>{detail}</span>
      </div>
      <div>
        <div className="jp" lang="ja">{stem}<span className="changed">{result.kanji.slice(stem.length)}</span></div>
        <div>{result.romaji}</div>
        <Pitch verb={verb} type={type} />
        <div className="text-slate-600">{meaning(verb, type)}</div>
      </div>
    </div>
    {verb.group === 'Godan' && <GodanPattern verb={verb} type={type} suffix={suffix} />}
  </div>;
}

function groupRule(verb: Verb, type: ConjugationType) {
  if (verb.group === 'Ichidan') {
    return 'Drop る and add the new ending. Many verbs ending in -iru or -eru are Ichidan, but 帰る is Godan.';
  }
  if (type === 'te_form' || type === 'plain_past') {
    return 'The final kana determines the sound change. 行く is an exception to the usual く pattern.';
  }
  if (type === 'plain_negative' && verb.hiragana.endsWith('う')) {
    return 'Godan verbs use the a sound before ない. For verbs ending in う, change う to わ, as in 買わない.';
  }
  const vowel = { polite_present: 'i', polite_past: 'i', plain_negative: 'a', potential: 'e', volitional: 'o' };
  return `Godan verbs use five vowel sounds. Change the final u sound to ${vowel[type]}, then add the ending.`;
}

function RegularGroup({ verbs, type }: { verbs: Verb[]; type: ConjugationType }) {
  const [verb, setVerb] = useState(verbs[0]);
  const isGodan = verb.group === 'Godan';
  return <section className="verb-group">
    <div className="space-y-2">
      <h3>{isGodan ? '1 · Godan' : '2 · Ichidan'} <span lang="ja">{isGodan ? '五段' : '一段'}</span></h3>
      <p>{groupRule(verb, type)}</p>
      <select className="chip w-full" aria-label={verb.group + ' example'} value={verb.id}
        onChange={e => setVerb(verbs.find(v => v.id === e.target.value)!)}>
        {verbs.map(v => <option key={v.id} value={v.id}>{v.kanji} · {v.meaning}</option>)}
      </select>
    </div>
    <ConjugationFlow verb={verb} type={type} />
  </section>;
}

export function ConjugationGuide({ practiseForm }: { practiseForm: (form: ConjugationType) => void }) {
  const [form, setForm] = useState(CONJUGATION_INFOS[0]);
  const example = parseExample({ id: form.type, text: form.example, translation: form.translation });
  return <div className="conjugation-guide space-y-4">
    <div className="panel form-lesson">
      <div className="space-y-3">
        <label className="block">
          <span className="eyebrow">Target form</span>
          <select className="chip w-full mt-2" value={form.type} aria-label="Target form"
            onChange={e => setForm(CONJUGATION_INFOS.find(f => f.type === e.target.value)!)}>
            {CONJUGATION_INFOS.map(f => <option key={f.type} value={f.type}>{f.name} · {f.furigana}</option>)}
          </select>
        </label>
        <button type="button" className="primary w-full" onClick={() => practiseForm(form.type)}>
          <PenLine size={18} aria-hidden /> Practise this form
        </button>
      </div>
      <div aria-live="polite" className="space-y-1">
        <p>{form.jpDescription}</p>
        <div className="flex flex-wrap items-baseline gap-x-3">
          <Example example={example} />
          <span className="text-sm text-slate-700">{form.translation}</span>
        </div>
      </div>
    </div>
    <div className="panel">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <h2>Verb conjugation</h2>
        <div className="flex gap-3 text-sm font-medium">
          <span className="original">Original ending</span><span className="changed">New ending</span>
        </div>
      </div>
      <div aria-live="polite">
        <RegularGroup verbs={godan} type={form.type} />
        <RegularGroup verbs={ichidan} type={form.type} />
        <section className="verb-group">
          <div className="space-y-2">
            <h3>3 · Irregular <span lang="ja">不規則</span></h3>
            <p>Learn する and 来る separately. Watch the reading of 来 change from く to き or こ. The potential of する is できる.</p>
          </div>
          <div className="space-y-5 min-w-0">
            {irregular.map(verb => <ConjugationFlow key={verb.id} verb={verb} type={form.type} />)}
          </div>
        </section>
      </div>
    </div>
  </div>;
}
