import { useText } from './i18n';
import { useState } from 'react';
import { matchesAnswer } from './romaji';
import { X } from 'lucide-react';
import { Example, Note } from './GrammarNote';
import { ProgressBar } from './Controls';
import { CONJUGATION_INFOS } from './data';
import { KanaInput } from './KanaInput';
import type { grammarQuiz } from './grammar';
import type { QuizQuestion } from './types';
import { updateSRSProgress } from './srs';

export type Question = ReturnType<typeof grammarQuiz>[number] | QuizQuestion;

function VerbPrompt({ question: q, keyboard, answered, submit }: {
  question: QuizQuestion; keyboard: boolean; answered: boolean; submit: (correct: boolean) => void;
}) {
  const t = useText();
  const [text, setText] = useState('');
  const form = CONJUGATION_INFOS.find(c => c.type === q.conjugationType)!;
  function check() {
    if (!text.trim() || answered) return;
    const correct = matchesAnswer(text, q.correctKanji, q.correctHiragana);
    updateSRSProgress(q.verb.id, q.conjugationType, correct);
    submit(correct);
  }
  return <>
    {q.isSentenceMode && <>
      <p lang="ja" className="jp text-2xl leading-relaxed">{q.sentencePreText}<mark>{answered ? q.correctKanji : text || '＿＿'}</mark>{q.sentencePostText}</p>
      <p>{t.sentence(q)}</p>
    </>}
    <h2><span className="jp" lang="ja">{q.verb.kanji}</span> ({t.verb(q.verb).meaning}) → {t.formInfo(form).name}</h2>
    <form className="space-y-4" onSubmit={event => { event.preventDefault(); check(); }}>
      <KanaInput text={text} setText={setText} reading={q.correctHiragana} keyboard={keyboard} answered={answered} autoFocus />
      {!answered && <button className="primary" disabled={!text.trim()}>{t.check}</button>}
    </form>
  </>;
}

export function Quiz({ questions, keyboard, finish, exit }: {
  questions: Question[]; keyboard: boolean; finish: (scores: boolean[]) => void; exit: () => void;
}) {
  const t = useText();
  const [scores, setScores] = useState<boolean[]>([]);
  const [answer, setAnswer] = useState<{ correct: boolean; choice?: string }>();
  const current = questions[scores.length];
  const grammar = 'topic' in current ? current : undefined;
  const topic = grammar && t.topic(grammar.topic);
  const correctChoice = grammar?.completions ? grammar.example.focusReading : grammar?.topic.id;
  const options = grammar?.completions?.map(label => ({ id: label, label }))
    ?? grammar?.choices.map(choice => ({ id: choice.id, label: t.topic(choice).meaning }));
  function next() {
    if (!answer) return;
    const updated = [...scores, answer.correct];
    if (updated.length === questions.length) return finish(updated);
    setScores(updated);
    setAnswer(undefined);
    window.scrollTo(0, 0);
  }
  return <section className="max-w-2xl mx-auto space-y-5">
    <div className="flex items-center justify-between">
      <h1 className="text-xl">{t.question(scores.length + 1, questions.length)}</h1>
      <button onClick={exit} className="flex gap-1 items-center"><X size={16} />{t.quit}</button>
    </div>
    <ProgressBar label={t.answered} value={scores.length + Number(!!answer)} total={questions.length} />
    <div className="panel space-y-5">
      {'topic' in current ? <>
        <h2>{current.topic.level} · {current.completions ? t.gapQuestion
            : current.topic.quizOnFormation ? t.formationQuestion
            : t.usageQuestion}</h2>
        <Example example={current.example} gap={!!current.completions && !answer} />
        {current.completions && !answer && <p>{topic.examples.find(e => e.id === current.example.id)!.translation}</p>}
        <div className="grid gap-2">
          {options?.map(option => <button key={option.id} lang={current.completions ? "ja" : t.locale} disabled={!!answer}
            onClick={() => setAnswer({ correct: correctChoice === option.id, choice: option.id })}
            className={'text-left p-3 border rounded-xl ' + (
              answer && option.id === correctChoice ? 'bg-teal-50 border-teal-700' :
              answer?.choice === option.id ? 'bg-red-50 border-red-700' : 'border-stone-200 enabled:hover:bg-stone-50'
            )}>{option.label}</button>)}
        </div>
      </> : <VerbPrompt key={current.id} question={current} keyboard={keyboard}
        answered={!!answer} submit={correct => setAnswer({ correct })} />}
      {answer && <>
        <div role="status" className="space-y-3 border-t border-stone-200 pt-4">
          <strong className={answer.correct ? 'text-teal-800' : 'text-red-700'}>{answer.correct ? t.correct : t.incorrect}</strong>
          {'topic' in current ? <><Note topic={current.topic} example={current.example} /><p>{topic.usage}</p>
            {!answer.correct && topic.mistake && <p className="text-orange-900">{topic.mistake}</p>}
          </> : <>
            <p><strong className="jp text-xl" lang="ja">{current.correctKanji} · {current.correctHiragana}</strong> · {current.correctRomaji}</p>
            <p>{t.explain(current)}</p>
          </>}
        </div>
        <button autoFocus className="primary" onClick={next}>{scores.length + 1 === questions.length ? t.finish : t.next}</button>
      </>}
    </div>
  </section>;
}
