import { useText } from './i18n';
import { Picker } from './Controls';
import { levels } from './grammar';
import { limits, defaults, type Preferences } from './settings';

export function SettingsPage({ value, change, saved }: {
  value: Preferences; change: (next: Preferences) => void; saved: boolean;
}) {
  const t = useText();
  return <section className="max-w-2xl mx-auto space-y-5">
    <h1>{t.settings}</h1>
    <p role="status">{saved ? t.savedSettings : t.storageError}</p>
    <div className="panel space-y-6">
      <div className="space-y-3">
        <h2>{t.language}</h2>
        <div role="group" className="flex gap-2" aria-label={t.language}>
          {(['en', 'zh-Hant'] as const).map(locale => <button className="chip" key={locale}
            lang={locale} aria-pressed={value.locale === locale} onClick={() => change({ ...value, locale })}>
            {locale === 'en' ? 'English' : '繁體中文'}
          </button>)}
        </div>
      </div>
      <div className="space-y-3">
        <h2>{t.target}</h2>
        <p>{t.targetHelp}</p>
        <Picker label={t.target} options={levels} value={value.level}
          onChange={level => change({ ...value, level })} />
      </div>
      <div className="space-y-3">
        <h2>{t.limit}</h2>
        <Picker label={t.limitLabel} options={limits} value={value.limit}
          onChange={limit => change({ ...value, limit })} />
      </div>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={value.furigana} onChange={e => change({ ...value, furigana: e.target.checked })} />
        {t.showReadings}
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={value.largeText} onChange={e => change({ ...value, largeText: e.target.checked })} />
        {t.largeText} <span className="jp" lang="ja">日本語</span>
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={value.keyboard} onChange={e => change({ ...value, keyboard: e.target.checked })} />
        {t.autoKeyboard}
      </label>
    </div>
    <button className="link" onClick={() => change(defaults)}>{t.restore}</button>
  </section>;
}
