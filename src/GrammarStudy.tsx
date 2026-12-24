import { useState } from 'react';
import { grammarQuiz, levels, topics, type Topic } from './grammar';

const primary = 'rounded-xl px-5 py-3 font-semibold bg-slate-900 text-white hover:bg-indigo-800 disabled:opacity-40';

function Example({ topic }: { topic: Topic }) {
  return <p lang="ja" className="text-xl leading-loose">
    {topic.before}<mark className="bg-indigo-100 text-indigo-900 font-bold rounded px-1">{topic.focus}</mark>{topic.after}
  </p>;
}

function Note({ topic }: { topic: Topic }) {
  return <div className="space-y-1">
    <p className="text-indigo-700 font-semibold">{topic.level} · {topic.formation}</p>
    <p>{topic.meaning}</p>
    <Example topic={topic} />
    <p className="text-slate-600">{topic.translation}</p>
  </div>;
}

export function Grammar({ onFinish, onExit }: {
  onFinish: (results: boolean[]) => void;
  onExit: () => void;
}) {
  const [level, setLevel] = useState<string>('N5');
  const [query, setQuery] = useState('');
  const [questions, setQuestions] = useState<ReturnType<typeof grammarQuiz>>([]);
  const [results, setResults] = useState<boolean[]>([]);
  const [answer, setAnswer] = useState<Topic>();
  const current = questions[results.length];
  const selection = topics.filter(t =>
    (level === 'All' || t.level === level) &&
    [t.formation, t.meaning, t.before + t.focus + t.after, t.translation]
      .some(value => value.toLowerCase().includes(query.trim().toLowerCase()))
  );

  if (current) {
    const { topic, choices } = current;
    function next() {
      const updated = [...results, answer === topic];
      if (updated.length === questions.length) return onFinish(updated);
      setResults(updated);
      setAnswer(undefined);
    }
    return <section className="max-w-xl mx-auto bg-white rounded-3xl p-6 space-y-5">
      <div className="flex justify-between text-sm">
        <span>{topic.level} · Question {results.length + 1} of {questions.length}</span>
        <button onClick={() => { setQuestions([]); setResults([]); setAnswer(undefined); }}>Quit quiz</button>
      </div>
      <h2 className="font-bold">What does the highlighted expression do here?</h2>
      <Example topic={topic} />
      <div className="grid gap-2">
        {choices.map(choice => <button key={choice.meaning} disabled={!!answer}
          onClick={() => setAnswer(choice)}
          className={'text-left border p-3 rounded-xl ' + (
            answer && choice === topic ? 'bg-green-50 border-green-600' :
            answer === choice ? 'bg-red-50 border-red-600' : 'border-slate-200 enabled:hover:bg-indigo-50'
          )}>{choice.meaning}</button>)}
      </div>
      {answer && <div role="status" className="space-y-4">
        <strong>{answer === topic ? 'Correct!' : 'Review the correct usage below.'}</strong>
        <Note topic={topic} />
        <button className={primary} onClick={next}>{results.length + 1 === questions.length ? 'Finish quiz' : 'Next question'}</button>
      </div>}
    </section>;
  }

  return <section className="space-y-5">
    <button onClick={onExit} className="text-indigo-700">← Dashboard</button>
    <h2 className="text-3xl font-bold">JLPT grammar</h2>
    <p className="text-slate-600">Explore {topics.length} study notes. Levels are approximate. Each quiz draws up to ten questions from your selection.</p>
    <div className="flex flex-wrap gap-2">
      {['All', ...levels].map(item => <button key={item} aria-pressed={level === item}
        onClick={() => setLevel(item)}
        className="rounded-lg bg-white border border-slate-200 px-3 py-2 aria-pressed:bg-indigo-700 aria-pressed:text-white">{item}</button>)}
    </div>
    <input type="search" aria-label="Search grammar notes" placeholder="Search Japanese or English"
      className="w-full rounded-xl p-3 bg-white border border-slate-200" value={query} onChange={e => setQuery(e.target.value)} />
    <div className="flex items-center justify-between">
      <span>{selection.length} matching notes</span>
      <button disabled={!selection.length} className={primary} onClick={() => {setQuestions(grammarQuiz(selection)); window.scrollTo(0,0);}}>Start quiz</button>
    </div>
    <div className="grid md:grid-cols-2 gap-4">
      {selection.map(topic => <article key={topic.formation} className="bg-white rounded-2xl p-5 border border-slate-100"><Note topic={topic} /></article>)}
    </div>
  </section>;
}
