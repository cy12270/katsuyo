import { conjugate } from './conjugationEngine';
import { CONJUGATION_INFOS } from './data';
import { useText } from './i18n';
import type { VerbPair } from './minimalPairs';
import { Pitch } from './Pitch';
import { pitchAccent } from './pitchAccent';

export function PairComparison({ pair, expanded = false }: { pair: VerbPair; expanded?: boolean }) {
  const t = useText();
  const { verbs, examples, translations, hint } = t.pair(pair);
  const same = pitchAccent(verbs[0]) === pitchAccent(verbs[1]);
  return <div className="space-y-4">
    <div className="grid grid-cols-2 gap-2 sm:gap-4 text-center">
      {verbs.map((verb, i) => <div key={verb.id} className="pair-word">
        <span className="eyebrow">{t.group[verb.group]}</span>
        <h3 className="jp text-2xl font-semibold" lang="ja">{verb.kanji}</h3>
        <Pitch verb={verb} />
        <p className="text-sm text-slate-600">{verb.romaji}</p>
        <p className="font-semibold">{verb.meaning}</p>
        <p className="text-sm mt-2"><span lang="ja">{examples[i]}</span> · {translations[i]}</p>
      </div>)}
    </div>
    <p className="text-sm text-slate-700">
      {same && <strong>{t.samePitch}</strong>}{hint}
    </p>
    <details open={expanded}>
      <summary className="cursor-pointer font-semibold text-teal-800">{t.compareForms}</summary>
      <table className="pair-table mt-3">
        <thead>
          <tr>
            <th scope="col">{t.form}</th>
            {verbs.map(verb => <th key={verb.id} scope="col"><span lang="ja">{verb.kanji}</span> · {t.group[verb.group]}</th>)}
          </tr>
        </thead>
        <tbody>
          {CONJUGATION_INFOS.map(t.formInfo).map(({ name, type }) => <tr key={type}>
            <th scope="row">{name}</th>
            {verbs.map(verb => {
              if (pitchAccent(verb, type) == null) {
                return <td key={verb.id} className="text-sm text-slate-600">{t.unlisted}</td>;
              }
              const form = conjugate(verb, type);
              return <td key={verb.id}>
                <p className="jp font-semibold" lang="ja">{form.kanji}</p>
                <Pitch verb={verb} type={type} />
                <p className="text-sm text-slate-600">{form.romaji}</p>
              </td>;
            })}
          </tr>)}
        </tbody>
      </table>
    </details>
  </div>;
}
