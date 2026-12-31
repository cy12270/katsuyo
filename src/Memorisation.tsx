import { Pitch } from './Pitch';
import { useState } from 'react';
import { ArrowRight, AudioLines, Brain, ChartNoAxesGantt, Columns2, Grid2X2 } from 'lucide-react';
import { Picker } from './Controls';
import { CONJUGATION_INFOS, VERBS } from './data';
import { conjugate } from './conjugationEngine';
import { KanaInput } from './KanaInput';
import { matchesAnswer } from './romaji';
import { godanVerbs, vowels, vowelStep } from './memoryPractice';
import { TeChant } from './TeChant';
import { minimalPairs } from './minimalPairs';
import { PairComparison } from './PairComparison';
import { MemoryRound } from './MemoryRound';
import type { Verb } from './types';

function VerbSelect({ verbs, verb, change }: { verbs: Verb[]; verb: Verb; change: (v: Verb) => void }) {
  return <select className="chip max-w-full" aria-label="Example verb" value={verb.id}
    onChange={event => change(verbs.find(v => v.id === event.target.value)!)}>
    {verbs.map(v => <option key={v.id} value={v.id}>{v.kanji} · {v.meaning}</option>)}
  </select>;
}

function VowelChart() {
  const [verb, setVerb] = useState(godanVerbs[0]);
  const [column, setColumn] = useState(0);
  const steps = vowels.map(v => vowelStep(verb, v));
  const step = steps[column];
  return <section className="panel space-y-5">
    <div className="memory-heading">
      <h2>Godan vowel chart</h2>
      <VerbSelect verbs={godanVerbs} verb={verb} change={setVerb} />
    </div>
    <p>The U column shows the dictionary form. Choose a vowel to see how the ending changes.</p>
    <div className="grid grid-cols-5 gap-1 sm:gap-3" role="group" aria-label="Vowel shifts">
      {steps.map(({ letter, kana, label, suffix }, i) =>
        <button key={letter} className="vowel-key" aria-label={letter + " · " + kana + " · " + label} aria-pressed={i === column} onClick={() => setColumn(i)}>
          <strong>{letter}</strong>
          <span lang="ja" className="jp text-3xl">{kana}</span>
          <span className="text-sm" lang="ja">{suffix ? '＋' + suffix : '—'}</span>
          <span className="vowel-label">{label}</span>
        </button>)}
    </div>
    <div className="memory-focus text-center space-y-3" aria-live="polite">
      <h3 className="eyebrow">{step.letter} · {step.label}</h3>
      <div className="vowel-transform flex justify-center items-center flex-wrap gap-3 sm:gap-6 text-2xl font-semibold">
        {step.type && <>
          <span lang="ja" className="jp">{verb.kanji.slice(0,-1)}<span className="text-orange-800">{step.end}</span></span>
          <ArrowRight size={20} aria-hidden />
          <span lang="ja" className="jp">{step.kana}＋{step.suffix}</span>
          <ArrowRight size={20} aria-hidden />
        </>}
        <span lang="ja" className="jp">{verb.kanji.slice(0,-1)}<mark>{step.kana}{step.suffix}</mark></span>
      </div>
      <p><Pitch verb={verb} type={step.type} /> · {step.result.romaji} · <span className="inline-block">{step.gloss}</span></p>
      {step.end === 'う' && step.letter === 'A' && <p>For verbs ending in う, use わ before ない.</p>}
      {step.letter === 'O' && <p>The final う lengthens the o sound to ō.</p>}
    </div>
    <a className="link inline-flex gap-2 items-center" href="#learn/memorisation/challenges/vowels">
      Test my vowel shifts <ArrowRight size={17} />
    </a>
  </section>;
}

type Outcome = 'Correct' | 'Missed' | 'Revealed';

function LadderSteps({ verb, keyboard }: { verb: Verb; keyboard: boolean }) {
  const [steps, setSteps] = useState(CONJUGATION_INFOS);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const current = steps[index];
  const result = current && conjugate(verb, current.type);
  const outcome = outcomes[index];
  const retry = steps.filter((_, i) => outcomes[i] !== 'Correct');

  function restart(missedOnly: boolean) {
    setSteps(missedOnly ? retry : CONJUGATION_INFOS);
    setOutcomes([]);
    setIndex(0);
    setText('');
  }

  return <div className="ladder-layout">
    <ol aria-label="Ladder steps" className="ladder-steps">
      {steps.map((form, i) => {
        const answer = conjugate(verb, form.type);
        return <li key={form.type} aria-current={index === i ? 'step' : undefined}>
          <span className="step-number">{i + 1}</span>
          <div>
            <strong>{form.name}</strong>
            {outcomes[i] && <div className="text-sm">{answer.kanji} · {answer.romaji}<br /><Pitch verb={verb} type={form.type} /></div>}
          </div>
          <span className="text-xs">{outcomes[i]}</span>
        </li>;
      })}
    </ol>
    <div className="memory-focus space-y-4">
      {current ? <>
        <div aria-live="polite">
          <p className="eyebrow">Step {index + 1} of {steps.length} · {verb.group}</p>
          <h3 className="text-xl font-semibold mt-2"><span className="jp" lang="ja">{verb.kanji}</span> → {current.name}</h3>
          <p className="text-slate-600"><Pitch verb={verb} /> · {verb.romaji} · {verb.meaning}</p>
        </div>
        {outcome ? <div role="status" className="space-y-3">
          <strong>{outcome === 'Missed' ? 'Incorrect · You entered ' + text : outcome}</strong>
          <p className="text-lg"><span lang="ja" className="jp font-semibold">{result.kanji}</span> · <Pitch verb={verb} type={current.type} /> · {result.romaji}</p>
          <p>{current.jpDescription}</p>
          <button className="primary" onClick={() => { setIndex(index + 1); setText(''); }}>
            {index === steps.length - 1 ? 'Finish ladder' : 'Next step'} <ArrowRight size={17} />
          </button>
        </div> : <form className="space-y-3" onSubmit={e => {
          e.preventDefault();
          if (!text.trim()) return;
          setOutcomes([...outcomes, matchesAnswer(text, result.kanji, result.hiragana) ? 'Correct' : 'Missed']);
        }}>
          <KanaInput text={text} setText={setText} reading={result.hiragana} keyboard={keyboard} />
          <div className="flex flex-wrap gap-3">
            <button className="primary" disabled={!text.trim()}>Check answer</button>
            <button type="button" className="chip" onClick={() => setOutcomes([...outcomes, 'Revealed'])}>Reveal answer</button>
          </div>
        </form>}
      </> : <div role="status" className="space-y-3">
        <h3 className="text-xl font-semibold">Ladder complete</h3>
        <p>{steps.length - retry.length} of {steps.length} recalled without help.</p>
        <div className="flex flex-wrap gap-3">
          {!!retry.length && <button className="primary" onClick={() => restart(true)}>Retry missed and revealed ({retry.length})</button>}
          <button className="chip" onClick={() => restart(false)}>Restart ladder</button>
        </div>
      </div>}
    </div>
  </div>;
}

function Ladder({ keyboard }: { keyboard: boolean }) {
  const [verb, setVerb] = useState(VERBS[0]);
  return <section className="panel space-y-5">
    <div className="memory-heading">
      <h2>Conjugation ladder</h2>
      <VerbSelect verbs={VERBS} verb={verb} change={setVerb} />
    </div>
    <p>Recall all seven forms of one verb. Type your answer or say it aloud and reveal it. Changing verbs starts a new ladder.</p>
    <LadderSteps key={verb.id} verb={verb} keyboard={keyboard} />
  </section>;
}

const modes = ['Verb groups', 'Vowel shifts', 'Reverse conjugation', 'Pitch accent'] as const;
function Challenges({ initial }: { initial: typeof modes[number] }) {
  const [mode, setMode] = useState(initial);
  return <section className="panel space-y-5">
    <h2>Memory challenges</h2>
    <Picker<typeof modes[number]> label="Challenge type" options={modes} value={mode} onChange={setMode} />
    <MemoryRound key={mode} mode={mode} />
  </section>;
}

const pairReadings = minimalPairs.map(pair => pair.verbs[0].hiragana);

function MinimalPairs() {
  const [reading, setReading] = useState(pairReadings[0]);
  const [practising, setPractising] = useState(false);
  return <section className="panel space-y-4">
    <div className="memory-heading">
      <h2>Pitch Accent Minimal Pairs</h2>
      <button className={practising ? 'chip' : 'primary'} onClick={() => setPractising(!practising)}>
        {practising ? 'Back to pairs' : 'Practise pairs'}
      </button>
    </div>
    {practising ? <MemoryRound mode="Minimal pairs" /> : <>
      <p>Choose a reading. Follow the dots as you say each verb aloud. Where does the pitch drop?</p>
      <Picker<string> label="Pair reading" options={pairReadings} value={reading} onChange={setReading} />
      <PairComparison key={reading} pair={minimalPairs[pairReadings.indexOf(reading)]} expanded />
    </>}
  </section>;
}

const activities = [
  ['', 'Vowel chart', Grid2X2], ['chant', 'て-form chant', AudioLines],
  ['ladder', 'Conjugation ladder', ChartNoAxesGantt], ['challenges', 'Memory challenges', Brain],
  ['minimal-pairs', 'Pitch Accent Minimal Pairs', Columns2],
] as const;

export function Memorisation({ activity = '', keyboard }: { activity?: string; keyboard: boolean }) {
  const [page, mode] = activity.split('/');
  return <div className="space-y-4">
    <div className="memory-links" role="group" aria-label="Memorisation activities">
      {activities.map(([id, name, Icon]) => <a href={'#learn/memorisation' + (id ? '/' + id : '')} key={id}
        aria-current={page === id ? 'page' : undefined}><Icon size={19} aria-hidden />{name}</a>)}
    </div>
    {page === 'chant' ? <TeChant />
      : page === 'ladder' ? <Ladder keyboard={keyboard} />
      : page === 'minimal-pairs' ? <MinimalPairs />
      : page === 'challenges' ? <Challenges key={mode} initial={mode === 'vowels' ? 'Vowel shifts' : 'Verb groups'} />
      : <VowelChart />}
  </div>;
}
