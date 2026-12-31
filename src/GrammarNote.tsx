import { createContext, useContext } from 'react';
import { unitFor, type Topic, type GrammarExample } from './grammar';

export const Furigana = createContext(false);

function Japanese({ parts }: { parts: GrammarExample['before'] }) {
  const enabled = useContext(Furigana);
  return <>{parts.map(({ base, reading }, i) => enabled && reading
    ? <ruby key={i}>{base}<rt>{reading}</rt></ruby>
    : base)}</>;
}

export function Example({ example, gap = false }: { example: GrammarExample; gap?: boolean }) {
  return <p lang="ja" className="jp text-xl leading-loose">
    <Japanese parts={example.before} /><mark>{gap ? <span aria-label="Blank">＿＿＿</span> : <Japanese parts={example.focus} />}</mark><Japanese parts={example.after} />
  </p>;
}

export function Note({ topic, detailed, example = topic.examples[0] }: {
  topic: Topic; detailed?: boolean; example?: GrammarExample;
}) {
  const unit = unitFor(topic);
  return <div className="space-y-3">
    {unit && <p className="eyebrow">Unit {unit.number} · {unit.name}</p>}
    <h3 className="font-semibold text-teal-800">{topic.level} · {topic.formation}</h3>
    <p className="font-medium">{topic.meaning}</p>
    {detailed && <p className="text-slate-700 leading-relaxed">{topic.usage}</p>}
    {(detailed ? topic.examples : [example]).map(item => <div key={item.id} className="space-y-1">
      <Example example={item} />
      {item.romaji && <p lang="ja-Latn" className="text-sm text-teal-800">{item.romaji}</p>}
      <p className="text-sm text-slate-600">{item.translation}</p>
    </div>)}
    {detailed && topic.mistake && <aside className="rounded-xl bg-orange-50 p-4 text-sm text-orange-950">
      <strong>Common mistake</strong>
      <p className="mt-1">{topic.mistake}</p>
    </aside>}
  </div>;
}
