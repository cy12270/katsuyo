import { Pitch, PitchKey } from './Pitch';
import { useState } from 'react';
import { Bookmark, ChevronRight } from 'lucide-react';
import { CONJUGATION_INFOS, VERBS } from './data';
import { conjugate } from './conjugationEngine';
import { keyboardRomaji } from './romaji';
import { levels, topics, pairs, topicById, readBookmarks, type Level, type Topic } from './grammar';
import { Picker, SearchField } from './Controls';
import { Note } from './GrammarNote';
import { Memorisation } from './Memorisation';
import { ConjugationGuide } from './ConjugationGuide';
import type { ConjugationType } from './types';

function matches(query: string, ...fields: string[]) {
  const term = query.trim().normalize().toLowerCase();
  return fields.some(field => field.toLowerCase().includes(term));
}

interface LibraryProps {
  initial: Level;
  start: (selection: Topic[]) => void;
  route: string;
  furigana: boolean;
  toggleFurigana: () => void;
}

const bookmarkKey = 'katsuyo.grammar.bookmarks.v1';

function GrammarLibrary({ initial, start, route, furigana, toggleFurigana }: LibraryProps) {
  const [level, setLevel] = useState<Level | 'All'>(initial);
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState(() => readBookmarks(localStorage.getItem(bookmarkKey)));
  const [failed, setFailed] = useState(false);
  const [, firstId, secondId] = route.split('/');
  const first = topicById.get(firstId);
  const second = first && secondId !== firstId ? topicById.get(secondId) : undefined;

  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
    try {
      localStorage.setItem(bookmarkKey, JSON.stringify(next));
      setSaved(next);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }

  function bookmark(t: Topic) {
    const active = saved.includes(t.id);
    return <button className="inline-flex items-center gap-1.5 link py-2" onClick={() => toggle(t.id)}
      aria-label={'Bookmark ' + t.formation} aria-pressed={active}>
      <Bookmark size={17} fill={active ? 'currentColor' : 'none'} />{active ? 'Saved' : 'Save'}
    </button>;
  }

  const reading = <button className="chip" aria-pressed={furigana} onClick={toggleFurigana}>
    Furigana {furigana ? 'on' : 'off'}
  </button>;
  const warning = failed && <p role="alert">Couldn’t save bookmarks. Check your browser’s storage permissions.</p>;

  if (first) {
    const selected = second ? [first, second] : [first];
    const related = pairs.filter(pair => pair.ids.includes(first.id));
    const tip = second && related.find(pair => pair.ids.includes(second.id))?.tip;
    const base = '#learn/' + first.id;
    return <>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <a href="#learn" className="link">← All notes</a>
        {reading}
      </div>
      {warning}
      <h2>{second ? 'Compare grammar' : 'Grammar guide'}</h2>
      <div className="flex items-center flex-wrap gap-3">
        <select className="chip min-w-0 max-w-full truncate" aria-label="Compare with another topic"
          value={second?.id ?? ''} onChange={e => {
            location.hash = e.target.value ? base + '/' + e.target.value : base;
          }}>
          <option value="">Compare with another topic…</option>
          {levels.map(l => <optgroup label={l} key={l}>
            {topics.filter(t => t.id !== first.id && t.level === l).map(t =>
              <option value={t.id} key={t.id}>{t.formation}</option>)}
          </optgroup>)}
        </select>
        {second ? <a className="link" href={base}>Close comparison</a> : related.map(pair => {
          const other = topicById.get(pair.ids.find(id => id !== first.id)!)!;
          return <a key={other.id} className="link" href={base + '/' + other.id}>Compare with {other.formation}</a>;
        })}
      </div>
      {tip && <aside className="rounded-xl bg-teal-50 p-5 text-teal-950"><strong>Key difference</strong><p>{tip}</p></aside>}
      <div className={second ? 'grid md:grid-cols-2 gap-4' : ''}>
        {selected.map(t => <article key={t.id} className="panel">
          <Note topic={t} detailed />
          <div className="mt-4 border-t border-stone-200 pt-2">{bookmark(t)}</div>
        </article>)}
      </div>
      <button className="primary" onClick={() => start(selected)}>{second ? 'Quiz both topics' : 'Quiz this topic'}</button>
    </>;
  }

  const notes = topics.filter(t => (level === 'All' || t.level === level) &&
    (!savedOnly || saved.includes(t.id)) && matches(query, t.formation, t.meaning, t.usage,
      ...t.examples.flatMap(e => [e.sentence, e.kana, e.translation])));

  return <>
    <SearchField label="Search grammar in Japanese or English" value={query} onChange={setQuery} />
    <div className="flex items-center justify-between flex-wrap gap-3">
      <Picker<Level | 'All'> label="JLPT level" options={['All', ...levels] as const} value={level} onChange={setLevel} />
      <div className="flex gap-2 flex-wrap">
        <button className="chip" aria-pressed={savedOnly} onClick={() => {
          setSavedOnly(!savedOnly);
          if (!savedOnly) { setLevel('All'); setQuery(''); }
        }}>Bookmarks ({saved.length})</button>
        {reading}
      </div>
    </div>
    {warning}
    <div className="flex items-center justify-between flex-wrap gap-3">
      <p>{notes.length} {notes.length === 1 ? 'note' : 'notes'} · Approximate levels</p>
      <button className="primary" disabled={!notes.length} onClick={() => start(notes)}>Quiz this selection</button>
    </div>
    {!notes.length && <p role="status">{savedOnly && !saved.length
      ? 'Choose Save on a grammar note to add your first bookmark.'
      : 'No topics match. Try another level or a shorter search.'}</p>}
    <div className="grid md:grid-cols-2 gap-4">
      {notes.map(t => <article key={t.id} className="panel flex flex-col justify-between gap-4">
        <Note topic={t} />
        <div className="flex flex-wrap gap-2 justify-between items-center border-t border-stone-200 pt-2">
          <a className="link inline-flex items-center gap-1" href={'#learn/' + t.id}
            aria-label={'Open ' + t.formation}>Study & compare <ChevronRight size={16} /></a>
          {bookmark(t)}
        </div>
      </article>)}
    </div>
  </>;
}

const verbEntries = VERBS.map(verb => {
  const forms = CONJUGATION_INFOS.map(({ name, type }) => ({ name, type, ...conjugate(verb, type) }));
  const fields = [verb.meaning, ...[verb, ...forms].flatMap(form =>
    [form.kanji, form.hiragana, form.romaji, keyboardRomaji(form.hiragana)])];
  return { verb, forms, fields };
});

function VerbLibrary() {
  const [group, setGroup] = useState<string>('All');
  const [query, setQuery] = useState('');
  const verbs = verbEntries.filter(({ verb, fields }) =>
    (group === 'All' || verb.group === group) && matches(query, ...fields));

  return <>
    <SearchField label="Search verbs and forms in Japanese, rōmaji or English" value={query} onChange={setQuery} />
    <Picker<string> label="Verb group" options={['All', 'Godan', 'Ichidan', 'Irregular']} value={group} onChange={setGroup} />
    <p>{verbs.length} {verbs.length === 1 ? 'verb' : 'verbs'} · Select a verb to see its forms</p>
    {verbs.map(({ verb: v, forms }) => <details className="panel" key={v.id}>
      <summary className="cursor-pointer">
        <strong className="jp text-xl" lang="ja">{v.kanji}</strong>
        <span className="mx-2"><Pitch verb={v} /></span>
        <span className="inline-block">{v.meaning} <span className="text-sm text-teal-800"> · {v.group}</span></span>
      </summary>
      {v.notes && <p className="mt-3">{v.notes}</p>}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
        {forms.map(form => <div key={form.type} className="bg-stone-50 p-3 rounded-lg">
          <p className="text-sm">{form.name}</p>
          <p className="mb-2 text-slate-600"><strong className="jp text-xl text-slate-800" lang="ja">{form.kanji}</strong> · {form.romaji}</p>
          <Pitch verb={v} type={form.type} />
        </div>)}
      </div>
    </details>)}
  </>;
}

export function Learn({ verbs, practiseForm, keyboard = false, ...props }: LibraryProps & {
  verbs: boolean;
  keyboard?: boolean;
  practiseForm: (form: ConjugationType) => void;
}) {
  const [, section, ...activity] = props.route.split('/');
  const memory = section === 'memorisation';
  const diagram = props.route === 'learn/conjugation';
  return <section className="space-y-5">
    <h1>Learn</h1>
    <div className="learn-tabs flex gap-x-6 border-b border-stone-200">
      <a className="tab" href="#learn" aria-current={!verbs && !diagram && !memory ? 'page' : undefined}>Grammar</a>
      <a className="tab" href="#verbs" aria-current={verbs ? 'page' : undefined}>Verb library</a>
      <a className="tab" href="#learn/conjugation" aria-current={diagram ? 'page' : undefined}>Conjugation</a>
      <a className="tab" href="#learn/memorisation" aria-current={memory ? 'page' : undefined}>Memorisation</a>
    </div>
    {(verbs || diagram || memory) && <PitchKey />}
    {memory ? <Memorisation activity={activity.join('/')} keyboard={keyboard} />
      : diagram ? <ConjugationGuide practiseForm={practiseForm} /> : verbs ? <VerbLibrary /> : <GrammarLibrary {...props} />}
  </section>;
}
