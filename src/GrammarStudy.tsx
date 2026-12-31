import { Pitch, PitchKey } from './Pitch';
import { useState } from 'react';
import { Bookmark, ChevronRight } from 'lucide-react';
import { CONJUGATION_INFOS, VERBS } from './data';
import { conjugate } from './conjugationEngine';
import { keyboardRomaji } from './romaji';
import { levels, topics, pairs, unitFor, unitsFor, topicById, readBookmarks, type GrammarMode, type Level, type Topic } from './grammar';
import { Picker, SearchField } from './Controls';
import { Note } from './GrammarNote';
import { Memorisation } from './Memorisation';
import { ConjugationGuide } from './ConjugationGuide';
import { useText } from './i18n';
import type { ConjugationType, Verb } from './types';

function matches(query: string, ...fields: string[]) {
  const term = query.trim().normalize().toLowerCase();
  return fields.some(field => field.toLowerCase().includes(term));
}

function topicFields(topic: Topic) {
  return [topic.formation, topic.meaning, topic.usage, topic.mistake ?? '',
    ...topic.examples.map(example => example.translation)];
}

interface LibraryProps {
  initial: Level;
  start: (selection: Topic[], mode?: GrammarMode) => void;
  route: string;
  furigana: boolean;
  toggleFurigana: () => void;
}

const bookmarkKey = 'katsuyo.grammar.bookmarks.v1';

function GrammarLibrary({ initial, start, route, furigana, toggleFurigana }: LibraryProps) {
  const t = useText();
  const [filter, setFilter] = useState<Level | 'All'>(initial);
  const [returnRoute, setReturnRoute] = useState<string>();
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState(() => readBookmarks(localStorage.getItem(bookmarkKey)));
  const [failed, setFailed] = useState(false);
  const [, firstId, secondId] = route.split('/');
  const routeLevel = levels.find(l => l.toLowerCase() === firstId);
  const level = routeLevel ?? filter;
  const units = unitsFor(level);
  const unit = routeLevel ? units.find(u => String(u.number) === secondId) : undefined;
  const first = topicById.get(firstId);
  const second = first && secondId !== firstId ? topicById.get(secondId) : undefined;

  function chooseLevel(next: Level | 'All') {
    setFilter(next);
    if (unitsFor(next).length) location.hash = 'learn/' + next.toLowerCase();
    else if (routeLevel) location.hash = 'learn';
  }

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

  function bookmark(topic: Topic) {
    const active = saved.includes(topic.id);
    return <button className="inline-flex items-center gap-1.5 link py-2" onClick={() => toggle(topic.id)}
      aria-label={t.bookmark(t.topic(topic).formation)} aria-pressed={active}>
      <Bookmark size={17} fill={active ? 'currentColor' : 'none'} />{active ? t.saved : t.save}
    </button>;
  }

  const reading = <button className="chip" aria-pressed={furigana} onClick={toggleFurigana}>
    {furigana ? t.readingsOn : t.readingsOff}
  </button>;
  const warning = failed && <p role="alert">{t.bookmarkWarning}</p>;

  function gapButton(selection: Topic[]) {
    if (!selection.length || !selection.every(topic => topic.examples.some(e => e.distractor))) return null;
    return <button className="chip" onClick={() => start(selection, 'gap')}>{t.gap}</button>;
  }

  if (first) {
    const selected = second ? [first, second] : [first];
    const lessonUnit = unitFor(first);
    const index = lessonUnit ? lessonUnit.lessons.indexOf(first) : -1;
    const previous = lessonUnit?.lessons[index - 1];
    const next = lessonUnit?.lessons[index + 1];
    const related = pairs.filter(pair => pair.ids.includes(first.id));
    const comparison = second && related.find(pair => pair.ids.includes(second.id));
    const base = '#learn/' + first.id;
    return <>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <a href={'#' + (returnRoute ?? lessonUnit?.route ?? 'learn')} className="link">
          ← {lessonUnit ? t.lessonsBack : t.allNotes}
        </a>
        {reading}
      </div>
      {warning}
      {lessonUnit && !second ? <div className="flex items-center justify-between gap-2 flex-wrap">
        <a className="link" href={'#' + lessonUnit.route}>{first.level} · {t.unit(lessonUnit.number)}</a>
        <span className="text-sm">{t.lesson(index + 1, lessonUnit.lessons.length)}</span>
      </div> : <h2>{second ? t.compare : t.guide}</h2>}
      <div className="flex items-center flex-wrap gap-3">
        <select className="chip min-w-0 max-w-full truncate" aria-label={t.compareOther}
          value={second?.id ?? ''} onChange={e => {
            location.hash = e.target.value ? base + '/' + e.target.value : base;
          }}>
          <option value="">{t.compareOther}…</option>
          {levels.map(l => <optgroup label={l} key={l}>
            {topics.filter(topic => topic.id !== first.id && topic.level === l).map(topic =>
              <option value={topic.id} key={topic.id}>{t.topic(topic).formation}</option>)}
          </optgroup>)}
        </select>
        {second ? <a className="link" href={base}>{t.closeComparison}</a> : related.map(pair => {
          const other = topicById.get(pair.ids.find(id => id !== first.id)!)!;
          return <a key={other.id} className="link" href={base + '/' + other.id}>{t.compareWith(t.topic(other).formation)}</a>;
        })}
      </div>
      {comparison && <aside className="rounded-xl bg-teal-50 p-5 text-teal-950"><strong>{t.difference}</strong><p>{t.tip(comparison)}</p></aside>}
      <div className={second ? 'grid md:grid-cols-2 gap-4' : ''}>
        {selected.map(topic => <article key={topic.id} className="panel">
          <Note topic={topic} detailed />
          <div className="mt-4 border-t border-stone-200 pt-2">{bookmark(topic)}</div>
        </article>)}
      </div>
      <div className="flex items-center gap-4 flex-wrap">
        <button className="primary" onClick={() => start(selected)}>{second ? t.quizBoth : t.quizOne}</button>
        {gapButton(selected)}
        {!second && previous && <a className="link" href={'#learn/' + previous.id}>← {t.previousLesson}</a>}
        {!second && next && <a className="link" href={'#learn/' + next.id}>{t.nextLesson} →</a>}
      </div>
    </>;
  }

  const notes = (unit?.lessons ?? topics).filter(topic => {
    if (level !== 'All' && topic.level !== level) return false;
    if (savedOnly && !saved.includes(topic.id)) return false;
    if (!query.trim()) return true;
    const lessonUnit = unitFor(topic);
    return matches(query, ...topicFields(topic), lessonUnit?.name ?? '',
      ...topic.examples.flatMap(e => [e.sentence, e.kana, e.romaji ?? ''])) ||
      (t.locale !== 'en' && matches(query, ...topicFields(t.topic(topic)), lessonUnit ? t.unitName(lessonUnit) : ''));
  });
  const overview = units.length > 0 && !unit && !savedOnly && !query.trim();

  return <>
    <SearchField label={t.searchGrammar} value={query} onChange={setQuery} />
    <div className="flex items-center justify-between flex-wrap gap-3">
      <Picker<Level | 'All'> label={t.level} options={['All', ...levels] as const} value={level}
        format={option => option === 'All' ? t.all : option} onChange={chooseLevel} />
      <div className="flex gap-2 flex-wrap">
        <button className="chip" aria-pressed={savedOnly} onClick={() => {
          setSavedOnly(!savedOnly);
          if (!savedOnly) { chooseLevel('All'); setQuery(''); }
        }}>{t.bookmarks} ({saved.length})</button>
        {reading}
      </div>
    </div>
    {warning}
    {unit && <div className="space-y-2">
      <a className="link" href={'#learn/' + level.toLowerCase()} onClick={() => { setQuery(''); setSavedOnly(false); }}>← {t.allUnits(level)}</a>
      <h2>{t.unit(unit.number)} · {t.unitName(unit)}</h2>
    </div>}
    <div className="flex items-center justify-between flex-wrap gap-3">
      <div>
        {overview && <h2>{t.overview(level, units.length)}</h2>}
        <p>{t.itemCount(notes.length, units.length > 0)}</p>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        <button className="primary" disabled={!notes.length} onClick={() => start(notes)}>
          {overview ? t.quizLevel(level) : unit && !query.trim() && !savedOnly ? t.quizUnit : t.quizSelection}
        </button>
        {gapButton(notes)}
      </div>
    </div>
    {!notes.length && <p role="status">{savedOnly && !saved.length ? t.noBookmarks : t.noMatches}</p>}
    {overview ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {units.map(u => <a key={u.number} href={'#' + u.route}
        className="panel flex flex-col gap-2 hover:border-teal-700">
        <span className="flex items-center justify-between">
          <span className="eyebrow">{t.unit(u.number)} · {t.lessonCount(u.lessons.length)}</span>
          <ChevronRight size={18} className="text-teal-800" aria-hidden />
        </span>
        <strong className="text-lg">{t.unitName(u)}</strong>
      </a>)}
    </div> : <div className="grid md:grid-cols-2 gap-4">
      {notes.map(topic => <article key={topic.id} className="panel flex flex-col justify-between gap-4">
        <Note topic={topic} />
        <div className="flex flex-wrap gap-2 justify-between items-center border-t border-stone-200 pt-2">
          <a className="link inline-flex items-center gap-1" href={'#learn/' + topic.id}
            onClick={() => setReturnRoute(route)} aria-label={t.open(t.topic(topic).formation)}>{t.studyCompare} <ChevronRight size={16} /></a>
          {bookmark(topic)}
        </div>
      </article>)}
    </div>}
  </>;
}

const verbEntries = VERBS.map(verb => {
  const forms = CONJUGATION_INFOS.map(info => ({ info, ...conjugate(verb, info.type) }));
  const fields = [verb.meaning, verb.notes ?? '', ...[verb, ...forms].flatMap(form =>
    [form.kanji, form.hiragana, form.romaji, keyboardRomaji(form.hiragana)])];
  return { verb, forms, fields };
});

function VerbLibrary() {
  const t = useText();
  const [group, setGroup] = useState<Verb['group'] | 'All'>('All');
  const [query, setQuery] = useState('');
  const verbs = verbEntries.map(({ verb, forms, fields }) => ({ verb: t.verb(verb), forms, fields }))
    .filter(({ verb, fields }) => (group === 'All' || verb.group === group) &&
      matches(query, ...fields, verb.meaning, verb.notes ?? ''));

  return <>
    <SearchField label={t.searchVerbs} value={query} onChange={setQuery} />
    <Picker<Verb['group'] | 'All'> label={t.verbGroup} options={['All', 'Godan', 'Ichidan', 'Irregular']}
      format={option => option === 'All' ? t.all : t.group[option]} value={group} onChange={setGroup} />
    <p>{t.selectVerb(verbs.length)}</p>
    {verbs.map(({ verb: v, forms }) => <details className="panel" key={v.id}>
      <summary className="cursor-pointer">
        <strong className="jp text-xl" lang="ja">{v.kanji}</strong>
        <span className="mx-2"><Pitch verb={v} /></span>
        <span className="inline-block">{v.meaning} <span className="text-sm text-teal-800"> · {t.group[v.group]}</span></span>
      </summary>
      {v.notes && <p className="mt-3">{v.notes}</p>}
      <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3 mt-4">
        {forms.map(form => <div key={form.info.type} className="bg-stone-50 p-3 rounded-lg">
          <p className="text-sm">{t.formInfo(form.info).name}</p>
          <p className="mb-2 text-slate-600"><strong className="jp text-xl text-slate-800" lang="ja">{form.kanji}</strong> · {form.romaji}</p>
          <Pitch verb={v} type={form.info.type} />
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
  const t = useText();
  const [, section, ...activity] = props.route.split('/');
  const memory = section === 'memorisation';
  const diagram = props.route === 'learn/conjugation';
  return <section className="space-y-5">
    <h1>{t.learn}</h1>
    <div className="learn-tabs flex gap-x-6 border-b border-stone-200">
      <a className="tab" href="#learn" aria-current={!verbs && !diagram && !memory ? 'page' : undefined}>{t.grammar}</a>
      <a className="tab" href="#verbs" aria-current={verbs ? 'page' : undefined}>{t.verbs}</a>
      <a className="tab" href="#learn/conjugation" aria-current={diagram ? 'page' : undefined}>{t.conjugation}</a>
      <a className="tab" href="#learn/memorisation" aria-current={memory ? 'page' : undefined}>{t.memorisation}</a>
    </div>
    {(verbs || diagram || memory) && <PitchKey />}
    {memory ? <Memorisation activity={activity.join('/')} keyboard={keyboard} />
      : diagram ? <ConjugationGuide practiseForm={practiseForm} /> : verbs ? <VerbLibrary /> : <GrammarLibrary {...props} />}
  </section>;
}
