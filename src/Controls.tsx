import { Search } from 'lucide-react';

export function Picker<T extends string | number>({ label, options, value, onChange, format }: {
  label: string;
  options: readonly T[];
  format?: (value: T) => string;
  value: T;
  onChange: (value: T) => void;
}) {
  return <div role="group" aria-label={label} className="flex gap-1.5 flex-wrap">
    {options.map(option => <button key={option} className="chip" aria-pressed={value === option}
      onClick={() => onChange(option)}>{format ? format(option) : option}</button>)}
  </div>;
}

export function SearchField({ label, value, onChange }: {
  label: string; value: string; onChange: (query: string) => void;
}) {
  return <label className="flex items-center gap-3 bg-white rounded-xl border border-stone-200 py-3 px-4 focus-within:ring-2 ring-teal-700">
    <Search size={18} aria-hidden />
    <input className="flex-1 min-w-0 outline-none" type="search" value={value}
      aria-label={label} placeholder={label} onChange={e => onChange(e.target.value)} />
  </label>;
}

export function ProgressBar({ label, value, total }: { label: string; value: number; total: number }) {
  return <progress className="block w-full h-2" aria-label={label} value={value} max={total || 1} />;
}
