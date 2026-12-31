import { conjugate } from './conjugationEngine';
import { useText } from './i18n';
import { pitchAccent, pitchBeats, type PitchTarget } from './pitchAccent';

export function Pitch({ verb, type }: PitchTarget) {
  const t = useText();
  const reading = type ? conjugate(verb, type).hiragana : verb.hiragana;
  const drop = pitchAccent(verb, type);
  if (drop == null) return <span lang="ja">{reading}</span>;
  const beats = pitchBeats(reading, drop);
  const label = t.pitch(reading, beats.map(b => b.high), drop);
  const width = beats.length * 21;
  const points = beats.map(({ high }, i) => ({ x: i * 21 + 10.5, y: high ? 5 : 16 }));
  return <span className="pitch" role="img" aria-label={label} title={label}>
    <svg viewBox={'0 0 ' + width + ' 40'} width={beats.length + 'em'} aria-hidden="true">
      <polyline points={points.map(p => p.x + ',' + p.y).join(' ')} fill="none" stroke="currentColor" strokeWidth="2" />
      {beats.map(({ kana, high }, i) => <g key={i}>
        <circle cx={points[i].x} cy={points[i].y} r="3.4" stroke="currentColor" strokeWidth="1.8"
          fill={high ? 'currentColor' : 'white'} />
        <text lang="ja" x={points[i].x} y="36" textAnchor="middle" fontSize={kana.length > 1 ? 11 : 15} fill="#203936">{kana}</text>
      </g>)}
    </svg>
    <span aria-hidden="true">[{drop}]</span>
  </span>;
}

export function PitchKey() {
  const t = useText();
  return <details className="text-sm text-slate-700">
    <summary className="cursor-pointer font-semibold text-teal-800">{t.pitchGuide}</summary>
    <p className="mt-2">{t.pitchHelp}</p>
    <p className="mt-1"><strong>[2]</strong>{t.dropTwo}<strong>[0]</strong>{t.noDrop}</p>
    <a className="link inline-block mt-2" href="https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/search/index" target="_blank"
      rel="noreferrer">{t.ojad}</a>
  </details>;
}
