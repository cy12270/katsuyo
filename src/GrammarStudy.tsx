import { useState } from 'react';
import { CONJUGATION_INFOS, VERBS } from './data';
import { conjugate } from './conjugationEngine';
import { levels, topics, type Level, type Topic } from './grammar';
import { Picker, SearchField } from './Controls';

export function Example({ topic }: { topic: Topic }) {
  return <p lang="ja" className="jp text-xl leading-loose">
    {topic.before}<mark>{topic.focus}</mark>{topic.after}
  </p>;
}

export function Note({ topic }: { topic: Topic }) {
  return <div className="space-y-2">
    <h3 className="font-semibold text-teal-800">{topic.level} · {topic.formation}</h3>
    <p>{topic.meaning}</p>
    <Example topic={topic} />
    <p className="text-sm text-slate-600">{topic.translation}</p>
  </div>;
}

function matches(query: string, ...fields: string[]) {
  return fields.some(field => field.toLowerCase().includes(query.trim().toLowerCase()));
}

function GrammarLibrary({ initial, start }: { initial: Level; start: (selection: Topic[]) => void }) {
  const [level, setLevel] = useState<Level | 'All'>(initial);
  const [query, setQuery] = useState('');
  const notes = topics.filter(t => (level === 'All' || t.level === level) &&
    matches(query, t.formation, t.meaning, t.before + t.focus + t.after, t.translation));

  return <>
    <SearchField label="Search grammar in Japanese or English" value={query} onChange={setQuery} />
    <Picker<Level | 'All'> label="JLPT level" options={['All', ...levels] as const} value={level} onChange={setLevel} />
    <div className="flex items-center justify-between flex-wrap gap-3">
      <p>{notes.length} notes · Approximate levels</p>
      <button className="primary" disabled={!notes.length} onClick={() => start(notes)}>Quiz this selection</button>
    </div>
    <div className="grid md:grid-cols-2 gap-4">
      {notes.map(t => <article key={t.id} className="panel"><Note topic={t} /></article>)}
    </div>
  </>;
}

function VerbLibrary() {
  const [group, setGroup] = useState<string>('All');
  const [query, setQuery] = useState('');
  const verbs = VERBS.filter(v => (group === 'All' || v.group === group) &&
    matches(query, v.kanji, v.hiragana, v.romaji, v.meaning));

  return <>
    <SearchField label="Search verbs in Japanese, romaji or English" value={query} onChange={setQuery} />
    <Picker<string> label="Verb group" options={['All', 'Godan', 'Ichidan', 'Irregular']} value={group} onChange={setGroup} />
    <p>{verbs.length} verbs · Select a verb to see its forms</p>
    {verbs.map(v => <details className="panel" key={v.id}>
      <summary className="cursor-pointer">
        <strong className="jp text-xl" lang="ja">{v.kanji}</strong>
        <span className="jp mx-2" lang="ja">{v.hiragana}</span>
        {v.meaning} <span className="text-sm text-teal-800"> · {v.group}</span>
      </summary>
      {v.notes && <p className="mt-3">{v.notes}</p>}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
        {CONJUGATION_INFOS.map(form => {
          const answer = conjugate(v, form.type);
          return <div key={form.type} className="bg-stone-50 p-3 rounded-lg">
            <p className="text-sm">{form.name}</p>
            <strong className="jp text-xl" lang="ja">{answer.kanji}</strong>
            <p className="text-slate-600"><span className="jp" lang="ja">{answer.hiragana}</span> · {answer.romaji}</p>
          </div>;
        })}
      </div>
    </details>)}
  </>;
}

export function Learn({ verbs, ...props }: { verbs: boolean; initial: Level; start: (selection: Topic[]) => void }) {
  return <section className="space-y-5">
    <h1>Learn</h1>
    <div className="flex gap-6 border-b border-stone-200">
      <a className="tab" href="#learn" aria-current={!verbs ? 'page' : undefined}>Grammar</a>
      <a className="tab" href="#verbs" aria-current={verbs ? 'page' : undefined}>Verb library</a>
    </div>
    {verbs ? <VerbLibrary /> : <GrammarLibrary {...props} />}
  </section>;
}
