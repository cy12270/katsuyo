import { Picker } from './Controls';
import { levels } from './grammar';
import { limits, defaults, type Preferences } from './settings';

export function SettingsPage({ value, change, saved }: {
  value: Preferences; change: (next: Preferences) => void; saved: boolean;
}) {
  return <section className="max-w-2xl mx-auto space-y-5">
    <h1>Settings</h1>
    <p role="status">{saved ? 'Changes save automatically in this browser.' : 'Storage unavailable. Changes will last until you reload.'}</p>
    <div className="panel space-y-6">
      <div className="space-y-3">
        <h2>Target JLPT level</h2>
        <p>Sets the default grammar quiz and the first notes you see.</p>
        <Picker label="Target JLPT level" options={levels} value={value.level}
          onChange={level => change({ ...value, level })} />
      </div>
      <div className="space-y-3">
        <h2>Maximum questions per quiz</h2>
        <Picker label="Question limit" options={limits} value={value.limit}
          onChange={limit => change({ ...value, limit })} />
      </div>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={value.furigana} onChange={e => change({ ...value, furigana: e.target.checked })} />
        Show furigana in grammar examples and quizzes
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={value.largeText} onChange={e => change({ ...value, largeText: e.target.checked })} />
        Larger Japanese examples and answers <span className="jp" lang="ja">日本語</span>
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={value.keyboard} onChange={e => change({ ...value, keyboard: e.target.checked })} />
        Open the kana keyboard for typed questions
      </label>
    </div>
    <button className="link" onClick={() => change(defaults)}>Restore default settings</button>
  </section>;
}
