import { Pitch } from './Pitch';
import { useState } from 'react';
import { ArrowRight, AudioLines, Brain, ChartNoAxesGantt, Columns2, Grid2X2 } from 'lucide-react';
import { Picker } from './Controls';
import { useText } from './i18n';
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
  const t = useText();
  return <select className="chip max-w-full" aria-label={t.exampleVerb} value={verb.id}
    onChange={event => change(verbs.find(v => v.id === event.target.value)!)}>
    {verbs.map(v => <option key={v.id} value={v.id}>{v.kanji} · {t.verb(v).meaning}</option>)}
  </select>;
}

function VowelChart() {
  const t = useText();
  const [verb, setVerb] = useState(godanVerbs[0]);
  const [column, setColumn] = useState(0);
  const steps = vowels.map(v => vowelStep(verb, v));
  const step = steps[column];
  return <section className="panel space-y-5">
    <div className="memory-heading">
      <h2>{t.godanChart}</h2>
      <VerbSelect verbs={godanVerbs} verb={verb} change={setVerb} />
    </div>
    <p>{t.chartHelp}</p>
    <div className="grid grid-cols-5 gap-1 sm:gap-3" role="group" aria-label={t.vowelShifts}>
      {steps.map(({ letter, kana, label, suffix }, i) =>
        <button key={letter} className="vowel-key" aria-label={letter + " · " + kana + " · " + t.vowel[label]} aria-pressed={i === column} onClick={() => setColumn(i)}>
          <strong>{letter}</strong>
          <span lang="ja" className="jp text-3xl">{kana}</span>
          <span className="text-sm" lang="ja">{suffix ? '＋' + suffix : '—'}</span>
          <span className="vowel-label">{t.vowel[label]}</span>
        </button>)}
    </div>
    <div className="memory-focus text-center space-y-3" aria-live="polite">
      <h3 className="eyebrow">{step.letter} · {t.vowel[step.label]}</h3>
      <div className="vowel-transform flex justify-center items-center flex-wrap gap-3 sm:gap-6 text-2xl font-semibold">
        {step.type && <>
          <span lang="ja" className="jp">{verb.kanji.slice(0,-1)}<span className="text-orange-800">{step.end}</span></span>
          <ArrowRight size={20} aria-hidden />
          <span lang="ja" className="jp">{step.kana}＋{step.suffix}</span>
          <ArrowRight size={20} aria-hidden />
        </>}
        <span lang="ja" className="jp">{verb.kanji.slice(0,-1)}<mark>{step.kana}{step.suffix}</mark></span>
      </div>
      <p><Pitch verb={verb} type={step.type} /> · {step.result.romaji} · <span className="inline-block">
        {step.type ? t.gloss(verb, step.type) : t.verb(verb).meaning}
      </span></p>
      {step.end === 'う' && step.letter === 'A' && <p>{t.waRule}</p>}
      {step.letter === 'O' && <p>{t.oRule}</p>}
    </div>
    <a className="link inline-flex gap-2 items-center" href="#learn/memorisation/challenges/vowels">
      {t.testShifts} <ArrowRight size={17} />
    </a>
  </section>;
}

type Outcome = 'Correct' | 'Missed' | 'Revealed';

function LadderSteps({ verb, keyboard }: { verb: Verb; keyboard: boolean }) {
  const t = useText();
  const [steps, setSteps] = useState(CONJUGATION_INFOS);
  const [outcomes, setOutcomes] = useState<Outcome[]>([]);
  const [index, setIndex] = useState(0);
  const [text, setText] = useState('');
  const current = steps[index] && t.formInfo(steps[index]);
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
    <ol aria-label={t.steps} className="ladder-steps">
      {steps.map((form, i) => {
        const answer = conjugate(verb, form.type);
        return <li key={form.type} aria-current={index === i ? 'step' : undefined}>
          <span className="step-number">{i + 1}</span>
          <div>
            <strong>{t.formInfo(form).name}</strong>
            {outcomes[i] && <div className="text-sm">{answer.kanji} · {answer.romaji}<br /><Pitch verb={verb} type={form.type} /></div>}
          </div>
          <span className="text-xs">{outcomes[i] && t.outcome[outcomes[i]]}</span>
        </li>;
      })}
    </ol>
    <div className="memory-focus space-y-4">
      {current ? <>
        <div aria-live="polite">
          <p className="eyebrow">{t.step(index + 1, steps.length)} · {t.group[verb.group]}</p>
          <h3 className="text-xl font-semibold mt-2"><span className="jp" lang="ja">{verb.kanji}</span> → {current.name}</h3>
          <p className="text-slate-600"><Pitch verb={verb} /> · {verb.romaji} · {t.verb(verb).meaning}</p>
        </div>
        {outcome ? <div role="status" className="space-y-3">
          <strong>{outcome === 'Missed' ? t.entered(text) : t.outcome[outcome]}</strong>
          <p className="text-lg"><span lang="ja" className="jp font-semibold">{result.kanji}</span> · <Pitch verb={verb} type={current.type} /> · {result.romaji}</p>
          <p>{current.jpDescription}</p>
          <button className="primary" onClick={() => { setIndex(index + 1); setText(''); }}>
            {index === steps.length - 1 ? t.finishLadder : t.nextStep} <ArrowRight size={17} />
          </button>
        </div> : <form className="space-y-3" onSubmit={e => {
          e.preventDefault();
          if (!text.trim()) return;
          setOutcomes([...outcomes, matchesAnswer(text, result.kanji, result.hiragana) ? 'Correct' : 'Missed']);
        }}>
          <KanaInput text={text} setText={setText} reading={result.hiragana} keyboard={keyboard} />
          <div className="flex flex-wrap gap-3">
            <button className="primary" disabled={!text.trim()}>{t.check}</button>
            <button type="button" className="chip" onClick={() => setOutcomes([...outcomes, 'Revealed'])}>{t.reveal}</button>
          </div>
        </form>}
      </> : <div role="status" className="space-y-3">
        <h3 className="text-xl font-semibold">{t.ladderDone}</h3>
        <p>{t.recalled(steps.length - retry.length, steps.length)}</p>
        <div className="flex flex-wrap gap-3">
          {!!retry.length && <button className="primary" onClick={() => restart(true)}>{t.retrySteps} ({retry.length})</button>}
          <button className="chip" onClick={() => restart(false)}>{t.restartLadder}</button>
        </div>
      </div>}
    </div>
  </div>;
}

function Ladder({ keyboard }: { keyboard: boolean }) {
  const t = useText();
  const [verb, setVerb] = useState(VERBS[0]);
  return <section className="panel space-y-5">
    <div className="memory-heading">
      <h2>{t.ladder}</h2>
      <VerbSelect verbs={VERBS} verb={verb} change={setVerb} />
    </div>
    <p>{t.ladderHelp}</p>
    <LadderSteps key={verb.id} verb={verb} keyboard={keyboard} />
  </section>;
}

const modes = ['Verb groups', 'Vowel shifts', 'Reverse conjugation', 'Pitch accent'] as const;
function Challenges({ initial }: { initial: typeof modes[number] }) {
  const t = useText();
  const [mode, setMode] = useState(initial);
  return <section className="panel space-y-5">
    <h2>{t.challenges}</h2>
    <Picker<typeof modes[number]> label={t.challengeType} options={modes} value={mode} onChange={setMode} format={value => t.challenge[value]} />
    <MemoryRound key={mode} mode={mode} />
  </section>;
}

const pairReadings = minimalPairs.map(pair => pair.verbs[0].hiragana);

function MinimalPairs() {
  const t = useText();
  const [reading, setReading] = useState(pairReadings[0]);
  const [practising, setPractising] = useState(false);
  return <section className="panel space-y-4">
    <div className="memory-heading">
      <h2>{t.minimalPairs}</h2>
      <button className={practising ? 'chip' : 'primary'} onClick={() => setPractising(!practising)}>
        {practising ? t.backPairs : t.practicePairs}
      </button>
    </div>
    {practising ? <MemoryRound mode="Minimal pairs" /> : <>
      <p>{t.pairHelp}</p>
      <Picker<string> label={t.pairReading} options={pairReadings} value={reading} onChange={setReading} />
      <PairComparison key={reading} pair={minimalPairs[pairReadings.indexOf(reading)]} expanded />
    </>}
  </section>;
}

const activities = [
  ['', 'vowelChart', Grid2X2], ['chant', 'chant', AudioLines],
  ['ladder', 'ladder', ChartNoAxesGantt], ['challenges', 'challenges', Brain],
  ['minimal-pairs', 'minimalPairs', Columns2],
] as const;

export function Memorisation({ activity = '', keyboard }: { activity?: string; keyboard: boolean }) {
  const t = useText();
  const [page, mode] = activity.split('/');
  return <div className="space-y-4">
    <div className="memory-links" role="group" aria-label={t.activities}>
      {activities.map(([id, name, Icon]) => <a href={'#learn/memorisation' + (id ? '/' + id : '')} key={id}
        aria-current={page === id ? 'page' : undefined}><Icon size={19} aria-hidden />{t[name]}</a>)}
    </div>
    {page === 'chant' ? <TeChant />
      : page === 'ladder' ? <Ladder keyboard={keyboard} />
      : page === 'minimal-pairs' ? <MinimalPairs />
      : page === 'challenges' ? <Challenges key={mode} initial={mode === 'vowels' ? 'Vowel shifts' : 'Verb groups'} />
      : <VowelChart />}
  </div>;
}
