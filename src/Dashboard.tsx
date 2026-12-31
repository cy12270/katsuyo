import { ArrowRight, BookOpen, CalendarClock, Languages, MessageSquareText, PenLine, RotateCcw, type LucideIcon } from 'lucide-react';
import { ProgressBar } from './Controls';
import { topics } from './grammar';
import { VERBS, SENTENCE_QUESTIONS } from './data';
import type { VerbMode } from './verbQuiz';
import type { reviewPool } from './srs';
import type { Preferences } from './settings';
import type { UserProgress } from './types';

type Stats = { pool: ReturnType<typeof reviewPool>; progress: UserProgress };
type Actions = Stats & { settings: Preferences; start: (mode: VerbMode | 'grammar') => void };

function StudyCard({ icon: Icon, title, detail, href, action, disabled }: {
  icon: LucideIcon; title: string; detail: string; href?: string; action?: () => void; disabled?: boolean;
}) {
  const content = <>
    <span className="flex items-center justify-between">
      <Icon size={25} className="text-teal-800" />
      <ArrowRight size={19} />
    </span>
    <strong className="block text-xl mt-6 mb-1">{title}</strong>
    <span className="text-slate-600 text-sm">{detail}</span>
  </>;
  return href ? <a className="panel study" href={href}>{content}</a>
    : <button className="panel study" disabled={disabled} onClick={action}>{content}</button>;
}

function Totals({ progress, pool }: Stats) {
  const { totalCorrect, totalAnswered, streak } = progress;
  return <dl className="panel grid grid-cols-3 text-center divide-x divide-stone-200">
    {[
      ['Day streak', streak],
      ['Accuracy', totalAnswered ? Math.round(totalCorrect / totalAnswered * 100) + '%' : '—'],
      ['Reviews due', pool.due.length],
    ].map(([title, value]) => <div key={title} className="flex flex-col-reverse gap-1">
      <dt className="text-sm text-slate-600">{title}</dt>
      <dd className="font-bold text-2xl">{value}</dd>
    </div>)}
  </dl>;
}

export function Home({ progress, settings, pool, start }: Actions) {
  const due = pool.due.length;
  const count = topics.filter(t => t.level === settings.level).length;
  return <section className="space-y-7">
    <div className="hero">
      <div className="eyebrow">JLPT {settings.level} · Today’s study</div>
      <h1 lang="ja" className="jp mt-3 mb-2">{progress.totalAnswered ? 'おかえりなさい' : 'こんにちは'}</h1>
      <p>{due ? 'You have ' + due + ' verb forms ready to review.' :
        'Practise with up to ' + Math.min(count, settings.limit) + ' grammar questions.'}</p>
      <button className="primary mt-6" onClick={() => start(due ? 'review' : 'grammar')}>
        {due ? 'Review verbs' : 'Start grammar quiz'} <ArrowRight size={18} />
      </button>
    </div>
    <div>
      <h2 className="mb-3">Study tools</h2>
      <div className="cards">
        <StudyCard icon={BookOpen} title="Grammar notes" detail={topics.length + ' topics · N5–N1'} href="#learn" />
        <StudyCard icon={Languages} title="Verb library" detail={VERBS.length + ' verbs with conjugations'} href="#verbs" />
        <StudyCard icon={PenLine} title="Practice" detail="Choose a quiz format" href="#practice" />
      </div>
    </div>
    <div>
      <div className="flex justify-between items-center mb-3"><h2>Your progress</h2><a href="#progress" className="link">View details →</a></div>
      <Totals progress={progress} pool={pool} />
    </div>
  </section>;
}

export function Practice({ settings, start, pool }: Actions) {
  const available = pool.due.length + pool.unseen.length;
  return <section className="space-y-5">
    <h1>Practice</h1>
    <p>Up to {settings.limit} questions per quiz. <a className="link" href="#settings">Change settings</a></p>
    <div className="cards">
      <StudyCard title={settings.level + ' grammar'} icon={BookOpen} detail="Identify the highlighted expression’s role." action={() => start('grammar')} />
      <StudyCard title="Conjugation" icon={PenLine} disabled={!available} action={() => start('standard')}
        detail={available ? 'Type the requested verb form. Reviews come first.' : 'All caught up. Come back when a form is due.'} />
      <StudyCard title="Sentences" icon={MessageSquareText} detail={'Fill in the missing verb in context. ' + SENTENCE_QUESTIONS.length + ' available.'} action={() => start('sentence')} />
    </div>
    <p>Rōmaji converts to kana as you type. Both <strong>kakō</strong> and <strong>kakou</strong> give かこう.
      For a specific grammar topic, <a className="link" href="#learn">filter the notes</a>.</p>
  </section>;
}

export function Review({ pool, start, settings }: Actions) {
  const due = pool.due.length;
  return <section className="space-y-5">
    <h1>Review</h1>
    <div className="panel space-y-4">
      <CalendarClock className="text-teal-800" />
      <h2>{due ? 'Verb forms due today · ' + due : 'No verb reviews due'}</h2>
      <p>Each typed answer schedules the next review of that verb form. Correct answers gradually extend the interval.</p>
      {due ? <button className="primary" onClick={() => start('review')}>Review {Math.min(due, settings.limit)} now <RotateCcw size={17} /></button>
        : <a href="#practice" className="primary">Choose a practice quiz</a>}
    </div>
  </section>;
}

export function Progress({ pool, progress }: Stats) {
  const seen = pool.total - pool.unseen.length;
  return <section className="space-y-5">
    <h1>Progress</h1>
    <Totals progress={progress} pool={pool} />
    <div className="panel space-y-4">
      <h2>Completed quizzes</h2>
      <p>{progress.totalCorrect} correct out of {progress.totalAnswered} answers</p>
      <ProgressBar label="Correct answers" value={progress.totalCorrect} total={progress.totalAnswered} />
      <h2 className="pt-3">Verb practice</h2>
      <p>{seen} of {pool.total} verb forms attempted · {pool.due.length} due for review</p>
      <ProgressBar label="Verb forms attempted" value={seen} total={pool.total} />
    </div>
  </section>;
}
