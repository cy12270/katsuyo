import { createContext, useContext } from 'react';
import { unitFor, type Topic, type GrammarExample } from './grammar';
import { useText } from './i18n';

export const Furigana = createContext(false);

function Japanese({ parts }: { parts: GrammarExample['before'] }) {
  const enabled = useContext(Furigana);
  return <>{parts.map(({ base, reading }, i) => enabled && reading
    ? <ruby key={i}>{base}<rt>{reading}</rt></ruby>
    : base)}</>;
}

export function Example({ example, gap = false }: { example: GrammarExample; gap?: boolean }) {
  const t = useText();
  return <p lang="ja" className="jp text-xl leading-loose">
    <Japanese parts={example.before} /><mark>{gap ? <span lang={t.locale} aria-label={t.blank}>＿＿＿</span> : <Japanese parts={example.focus} />}</mark><Japanese parts={example.after} />
  </p>;
}

export function Note({ topic: source, detailed, example }: {
  topic: Topic; detailed?: boolean; example?: GrammarExample;
}) {
  const t = useText();
  const unit = unitFor(source);
  const topic = t.topic(source);
  const current = topic.examples.find(item => item.id === example?.id) ?? topic.examples[0];
  return <div className="space-y-3">
    {unit && <p className="eyebrow">{t.unit(unit.number)} · {t.unitName(unit)}</p>}
    <h3 className="font-semibold text-teal-800">{topic.level} · {topic.formation}</h3>
    <p className="font-medium">{topic.meaning}</p>
    {detailed && <p className="text-slate-700 leading-relaxed">{topic.usage}</p>}
    {(detailed ? topic.examples : [current]).map(item => <div key={item.id} className="space-y-1">
      <Example example={item} />
      {item.romaji && <p lang="ja-Latn" className="text-sm text-teal-800">{item.romaji}</p>}
      <p className="text-sm text-slate-600">{item.translation}</p>
    </div>)}
    {detailed && topic.mistake && <aside className="rounded-xl bg-orange-50 p-4 text-sm text-orange-950">
      <strong>{t.mistake}</strong>
      <p className="mt-1">{topic.mistake}</p>
    </aside>}
  </div>;
}
