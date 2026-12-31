import { Pitch } from './Pitch';
import { useEffect, useRef, useState } from 'react';
import { Play, Square, Volume2 } from 'lucide-react';
import { useText } from './i18n';
import { chant } from './memoryPractice';
import { MemoryRound } from './MemoryRound';
import { keyboardRomaji } from './romaji';

function japaneseVoice() {
  if (!window.SpeechSynthesisUtterance) return;
  return window.speechSynthesis?.getVoices().find(v => /^ja([-_]|$)/i.test(v.lang));
}

function ChantLines() {
  const t = useText();
  const [active, setActive] = useState(-1);
  const [silent, setSilent] = useState(false);
  const cancel = useRef<() => void>(() => {});
  useEffect(() => {
    japaneseVoice(); // Some browsers only start loading voices on the first request.
    return () => cancel.current();
  }, []);

  function stop() {
    cancel.current();
    setActive(-1);
    setSilent(false);
  }

  function play(start: number, all: boolean) {
    cancel.current();
    const voice = japaneseVoice();
    setSilent(!voice);
    let timer: number;
    let speech: SpeechSynthesisUtterance | undefined;
    function clear() {
      window.clearTimeout(timer);
      if (speech) {
        speech.onend = speech.onerror = null;
        speech = undefined;
        window.speechSynthesis.cancel();
      }
    }
    cancel.current = clear;
    function line(i: number) {
      setActive(i);
      function next() {
        if (all && i + 1 < chant.length) line(i + 1);
        else stop();
      }
      function fallback() {
        clear();
        setSilent(true);
        timer = window.setTimeout(next, 3600);
      }
      if (!voice) return fallback();
      speech = new SpeechSynthesisUtterance(chant[i].spoken);
      speech.voice = voice;
      speech.lang = voice.lang;
      speech.rate = 0.82;
      speech.onend = () => {
        window.clearTimeout(timer);
        speech = undefined;
        timer = window.setTimeout(next, 850);
      };
      speech.onerror = fallback;
      timer = window.setTimeout(fallback, 12000);
      try {
        window.speechSynthesis.speak(speech);
      } catch {
        fallback();
      }
    }
    line(start);
  }

  return <>
    <div className="flex gap-3 flex-wrap items-center justify-between">
      <p>{t.chantHelp}</p>
      {active < 0
        ? <button className="primary" onClick={() => play(0, true)}><Play size={17} />{t.playChant}</button>
        : <button className="primary" onClick={stop}><Square size={16} />{t.stopChant}</button>}
    </div>
    {silent && <p role="status" className="text-sm text-slate-600">{t.silent}</p>}
    <div className="space-y-1">
      {chant.map(({ cue, answer, verb, form }, i) => {
        const exception = verb.id === 'iku';
        return <button className="chant-line" key={cue} aria-current={active === i}
          aria-describedby={'chant-pitch-' + verb.id}
          onClick={() => play(i, false)} aria-label={t.play(cue, form.kanji + ', ' + form.romaji)}>
          <span>
            <strong lang="ja" className="jp">{cue} → {exception ? form.kanji : answer}</strong>
            <small>{exception ? 'iku → itte' : keyboardRomaji(cue.split('・').join(' ')) + ' → ' + keyboardRomaji(answer)}</small>
          </span>
          <span>
            <span lang="ja">{exception ? 'いく → いって' : verb.kanji + ' → ' + form.kanji}</span>
            <small>{exception ? t.kuException : verb.romaji + ' → ' + form.romaji}</small>
          </span>
          <span className="chant-pitch" id={'chant-pitch-' + verb.id}>
            <Pitch verb={verb} /><span aria-hidden="true">→</span><Pitch verb={verb} type="te_form" />
          </span>
          <Volume2 size={18} aria-hidden />
        </button>;
      })}
    </div>
    <p className="text-sm text-slate-600">{t.pastRule}</p>
  </>;
}

export function TeChant() {
  const t = useText();
  const [recall, setRecall] = useState(false);
  return <section className="panel space-y-5">
    <div className="memory-heading">
      <h2>{t.chantTitle}</h2>
      <button className="chip" onClick={() => setRecall(!recall)}>{recall ? t.backChant : t.recall}</button>
    </div>
    {recall ? <MemoryRound mode="Chant recall" /> : <ChantLines />}
  </section>;
}
