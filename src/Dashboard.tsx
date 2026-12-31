import { ArrowRight, BookOpen, CalendarClock, Languages, MessageSquareText, PenLine, RotateCcw, type LucideIcon } from 'lucide-react';
import { ProgressBar } from './Controls';
import { useText } from './i18n';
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
  const t = useText();
  const { totalCorrect, totalAnswered, streak } = progress;
  return <dl className="panel grid grid-cols-3 text-center divide-x divide-stone-200">
    {[
      [t.streak, streak],
      [t.accuracy, totalAnswered ? Math.round(totalCorrect / totalAnswered * 100) + '%' : '—'],
      [t.due, pool.due.length],
    ].map(([title, value]) => <div key={title} className="flex flex-col-reverse gap-1">
      <dt className="text-sm text-slate-600">{title}</dt>
      <dd className="font-bold text-2xl">{value}</dd>
    </div>)}
  </dl>;
}

export function Home({ progress, settings, pool, start }: Actions) {
  const t = useText();
  const due = pool.due.length;
  const count = topics.filter(topic => topic.level === settings.level).length;
  return <section className="space-y-7">
    <div className="hero">
      <div className="eyebrow">JLPT {settings.level} · {t.today}</div>
      <h1 lang="ja" className="jp mt-3 mb-2">{progress.totalAnswered ? 'おかえりなさい' : 'こんにちは'}</h1>
      <p>{due ? t.dueMessage(due) : t.practiceMessage(Math.min(count, settings.limit))}</p>
      <button className="primary mt-6" onClick={() => start(due ? 'review' : 'grammar')}>
        {due ? t.reviewVerbs : t.startGrammar} <ArrowRight size={18} />
      </button>
    </div>
    <div>
      <h2 className="mb-3">{t.tools}</h2>
      <div className="cards">
        <StudyCard icon={BookOpen} title={t.notes} detail={t.topicCount(topics.length)} href="#learn" />
        <StudyCard icon={Languages} title={t.verbs} detail={t.verbCount(VERBS.length)} href="#verbs" />
        <StudyCard icon={PenLine} title={t.practice} detail={t.chooseFormat} href="#practice" />
      </div>
    </div>
    <div>
      <div className="flex justify-between items-center mb-3"><h2>{t.yourProgress}</h2><a href="#progress" className="link">{t.details} →</a></div>
      <Totals progress={progress} pool={pool} />
    </div>
  </section>;
}

export function Practice({ settings, start, pool }: Actions) {
  const t = useText();
  const available = pool.due.length + pool.unseen.length;
  return <section className="space-y-5">
    <h1>{t.practice}</h1>
    <p>{t.limitMessage(settings.limit)} <a className="link" href="#settings">{t.changeSettings}</a></p>
    <div className="cards">
      <StudyCard title={settings.level + ' ' + t.grammar.toLowerCase()} icon={BookOpen} detail={t.role} action={() => start('grammar')} />
      <StudyCard title={t.conjugation} icon={PenLine} disabled={!available} action={() => start('standard')}
        detail={available ? t.typeForm : t.caughtUp} />
      <StudyCard title={t.sentences} icon={MessageSquareText} detail={t.fillVerb(SENTENCE_QUESTIONS.length)} action={() => start('sentence')} />
    </div>
    <p>{t.romajiStart}<strong>kakō</strong>{t.romajiOr}<strong>kakou</strong>{t.romajiEnd}
      <a className="link" href="#learn">{t.filter}</a>{t.period}</p>
  </section>;
}

export function Review({ pool, start, settings }: Actions) {
  const t = useText();
  const due = pool.due.length;
  return <section className="space-y-5">
    <h1>{t.review}</h1>
    <div className="panel space-y-4">
      <CalendarClock className="text-teal-800" />
      <h2>{due ? t.dueToday(due) : t.noDue}</h2>
      <p>{t.schedule}</p>
      {due ? <button className="primary" onClick={() => start('review')}>{t.reviewNow(Math.min(due, settings.limit))} <RotateCcw size={17} /></button>
        : <a href="#practice" className="primary">{t.chooseQuiz}</a>}
    </div>
  </section>;
}

export function Progress({ pool, progress }: Stats) {
  const t = useText();
  const seen = pool.total - pool.unseen.length;
  return <section className="space-y-5">
    <h1>{t.progress}</h1>
    <Totals progress={progress} pool={pool} />
    <div className="panel space-y-4">
      <h2>{t.completed}</h2>
      <p>{t.answeredCount(progress.totalCorrect, progress.totalAnswered)}</p>
      <ProgressBar label={t.correctAnswers} value={progress.totalCorrect} total={progress.totalAnswered} />
      <h2 className="pt-3">{t.verbPractice}</h2>
      <p>{t.verbProgress(seen, pool.total, pool.due.length)}</p>
      <ProgressBar label={t.attempted} value={seen} total={pool.total} />
    </div>
  </section>;
}
