import { useEffect, useState } from 'react';
import { BookOpen, ChartNoAxesColumn, Flame, House, PenLine, RotateCcw, Settings, Trophy } from 'lucide-react';
import { Home, Practice, Progress, Review } from './Dashboard';
import { Furigana } from './GrammarNote';
import { Learn } from './GrammarStudy';
import { SettingsPage } from './SettingsPage';
import { readSettings, settingsKey, type Preferences } from './settings';
import { Quiz, type Question } from './Quiz';
import { grammarQuiz, topics, type GrammarMode, type Topic } from './grammar';
import { verbQuiz, type VerbMode } from './verbQuiz';
import { completeSession, loadProgress, reviewPool, saveProgress } from './srs';

const links = [
  ['home', 'Home', House], ['learn', 'Learn', BookOpen], ['practice', 'Practice', PenLine],
  ['review', 'Review', RotateCcw], ['progress', 'Progress', ChartNoAxesColumn], ['settings', 'Settings', Settings],
] as const;

function pageFromHash(route: string) {
  const [hash] = route.split('/');
  return links.find(([name]) => name === hash)?.[0] ?? (hash === 'verbs' ? 'verbs' : 'home');
}

function Header({ page, streak }: { page: ReturnType<typeof pageFromHash>; streak: number }) {
  return <header>
    <div className="frame flex items-center justify-between gap-3 py-4">
      <a href="#home" className="flex gap-2 items-center text-xl font-bold tracking-tight">
        <span className="brand" lang="ja">活</span>Katsuyō
      </a>
      <nav aria-label="Main">
        {links.map(([name, label, Icon]) => <a key={name} href={'#' + name}
          aria-current={(page === 'verbs' ? 'learn' : page) === name ? 'page' : undefined}>
          <Icon size={18} aria-hidden />{label}
        </a>)}
      </nav>
      <span className="flex gap-1 items-center font-semibold text-sm"><Flame size={18} color="#cc462c" />{streak} {streak === 1 ? 'day' : 'days'}</span>
    </div>
  </header>;
}

export default function App() {
  const [route, setRoute] = useState(() => location.hash.slice(1));
  const page = pageFromHash(route);
  const [progress, setProgress] = useState(loadProgress);
  const [settings, setSettings] = useState(() => readSettings(localStorage.getItem(settingsKey)));
  const [saved, setSaved] = useState(true);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [summary, setSummary] = useState<boolean[]>();
  const [empty, setEmpty] = useState(false);
  const pool = reviewPool();

  useEffect(() => {
    function navigate() {
      setRoute(location.hash.slice(1));
      setQuestions([]);
      setSummary(undefined);
      setEmpty(false);
      window.scrollTo(0, 0);
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  function change(next: Preferences) {
    setSettings(next);
    try {
      localStorage.setItem(settingsKey, JSON.stringify(next));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  }

  function start(mode: VerbMode | 'grammar', selection?: Topic[], format?: GrammarMode) {
    const items = mode === 'grammar'
      ? grammarQuiz(selection ?? topics.filter(t => t.level === settings.level), settings.limit, format)
      : verbQuiz(mode, settings.limit);
    setQuestions(items);
    setEmpty(!items.length);
    window.scrollTo(0, 0);
  }

  function finish(scores: boolean[]) {
    const updated = completeSession(loadProgress(), scores);
    saveProgress(updated);
    setProgress(updated);
    setSummary(scores);
    setQuestions([]);
    window.scrollTo(0, 0);
  }

  const actions = { progress, pool, start, settings };
  const busy = questions.length > 0;
  return <div className={settings.largeText ? 'large' : ''}>
    {!busy && !summary && <Header page={page} streak={progress.streak} />}
    <Furigana.Provider value={settings.furigana}>
      <main className="frame">
        {busy && <Quiz questions={questions} keyboard={settings.keyboard} finish={finish}
          exit={() => { setQuestions([]); window.scrollTo(0, 0); }} />}
        {summary && <section className="panel text-center space-y-5 max-w-lg mx-auto">
          <Trophy size={38} className="mx-auto text-teal-800" />
          <h1>Quiz complete</h1>
          <p className="text-xl">{summary.filter(Boolean).length} of {summary.length} correct</p>
          <button className="primary" onClick={() => setSummary(undefined)}>Back to {route === 'learn/conjugation' ? 'conjugation' : page}</button>
        </section>}
        <div hidden={busy || !!summary}>
          {empty && <p role="status">No questions available right now.</p>}
          {page === 'home' && <Home {...actions} />}
          {(page === 'learn' || page === 'verbs') &&
            <Learn keyboard={settings.keyboard} route={route} furigana={settings.furigana} toggleFurigana={() => change({ ...settings, furigana: !settings.furigana })}
              verbs={page === 'verbs'} practiseForm={form => start({ form })} initial={settings.level} start={(notes, format) => start('grammar', notes, format)} />}
          {page === 'practice' && <Practice {...actions} />}
          {page === 'review' && <Review {...actions} />}
          {page === 'progress' && <Progress {...actions} />}
          {page === 'settings' && <SettingsPage value={settings} change={change} saved={saved} />}
        </div>
      </main>
    </Furigana.Provider>
  </div>;
}
