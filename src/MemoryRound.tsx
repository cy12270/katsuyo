import { useText } from './i18n';
import { PairComparison } from './PairComparison';
import { Pitch } from './Pitch';
import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { ProgressBar } from './Controls';
import { memoryRound, type Card, type Challenge } from './memoryPractice';

export function MemoryRound({ mode }: { mode: Challenge }) {
  const t = useText();
  const [cards, setCards] = useState(() => memoryRound(mode));
  const [answers, setAnswers] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const card = cards[index];
  const choice = answers[index];
  const missed = cards.filter((c, i) => answers[i] && answers[i] !== c.answer);

  function restart(next: Card[]) {
    setCards(next);
    setAnswers([]);
    setIndex(0);
  }

  if (!card) return <div className="space-y-4" role="status">
    <h3 className="text-xl font-semibold">{t.roundDone} · {t.score(cards.length - missed.length, cards.length)}</h3>
    {missed.map(c => {
      const { feedback, label } = c.describe(t);
      return <p key={c.pitch.verb.id}><strong>{c.cue} → {label ? label(c.answer) : c.answer}</strong><br />{feedback}<br /><Pitch {...c.pitch} /></p>;
    })}
    <div className="flex flex-wrap gap-3">
      {!!missed.length && <button className="primary" onClick={() => restart(missed)}>{t.retry} ({missed.length})</button>}
      <button className="chip" onClick={() => restart(memoryRound(mode))}><RotateCcw size={16} className="inline mr-2" />{t.newRound}</button>
    </div>
  </div>;

  const { prompt, feedback, label = (value: string) => value } = card.describe(t);
  return <div className="space-y-4">
    <div className="flex items-center justify-between text-sm font-semibold">
      <span>{t.question(index + 1, cards.length)}</span>
      <span>{t.rightCount(answers.length - missed.length)}</span>
    </div>
    <ProgressBar label={t.answered} total={cards.length} value={answers.length} />
    <div className="memory-focus text-center" aria-live="polite">
      <h3 className="font-semibold">{prompt}</h3>
      {card.pair ? <div className="pair-prompt mt-4"><Pitch {...card.pitch} /></div>
        : <p lang="ja" className="jp text-3xl font-semibold mt-3">{card.cue}</p>}
      {card.reading && <p className="text-slate-600 mt-1">{card.reading}</p>}
    </div>
    <div className="flex gap-2 flex-wrap">
      {card.options.map(option => <button key={option} disabled={!!choice}
        className={'memory-choice flex-1 ' + (!choice ? '' : option === card.answer ? 'right' : option === choice ? 'wrong' : '')}
        onClick={() => setAnswers([...answers, option])}>{label(option)}</button>)}
    </div>
    {choice && <div className="flex flex-wrap items-center justify-between gap-4">
      <div role="status">
        <strong className={choice === card.answer ? 'text-teal-800' : 'text-red-800'}>
          {choice === card.answer ? t.correct : t.rightAnswer + ' · ' + label(card.answer)}
        </strong>
        <p>{feedback}</p>
        {!card.pair && <Pitch {...card.pitch} />}
      </div>
      <button className="primary" onClick={() => setIndex(index + 1)}>
        {index + 1 === cards.length ? t.results : t.next} <ArrowRight size={17} />
      </button>
    </div>}
    {choice && card.pair && <PairComparison key={index} pair={card.pair} />}
  </div>;
}
