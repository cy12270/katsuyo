import { useState } from 'react';
import { Keyboard } from 'lucide-react';
import grid from './data/hiragana.json';
import { quizInput } from './romaji';

export function KanaInput({ text, setText, reading, keyboard, answered = false, autoFocus = false }: {
  text: string;
  setText: (value: string) => void;
  reading: string;
  keyboard: boolean;
  answered?: boolean;
  autoFocus?: boolean;
}) {
  const [show, setShow] = useState(keyboard);
  return <>
    <div className="flex gap-2">
      <input autoFocus={autoFocus} className="jp text-xl min-w-0 flex-1 border border-stone-300 rounded-xl p-3"
        aria-label="Your answer" placeholder="Rōmaji or kana" value={text} disabled={answered}
        autoCapitalize="none" autoComplete="off" spellCheck={false}
        onChange={event => setText(quizInput(event.target.value, reading))} />
      <button type="button" className="chip" aria-label="Kana keyboard" aria-expanded={show}
        disabled={answered} onClick={() => setShow(!show)}><Keyboard /></button>
    </div>
    {!answered && <p className="text-sm text-slate-600">For long vowels, type a macron or the kana spelling, such as ō or ou for おう.</p>}
    {!answered && show && <div className="grid grid-cols-10 gap-0.5 sm:gap-1" lang="ja">
      {grid.flat().map((char, i) => char
        ? <button key={i} type="button" className="rounded bg-stone-100 hover:bg-teal-100 py-2"
            onClick={() => setText(text + char)}>{char}</button>
        : <span key={i} />)}
      <button type="button" className="chip col-span-10" lang="en" onClick={() => setText(text.slice(0,-1))}>Backspace</button>
    </div>}
  </>;
}
