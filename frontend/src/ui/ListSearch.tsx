import { useState } from 'react';
import { SAMPLE_TAG } from '../data/samples';

export type FilterDef = { key: string; label: string; options: { value: string; label: string }[] };
export const isSample = (notes?: string | null) => !!notes && notes.includes(SAMPLE_TAG);
export const SOURCE: FilterDef = { key: 'source', label: 'Show', options: [{ value: 'mine', label: 'My data' }, { value: 'sample', label: 'Samples' }] };

/** Search box plus optional filter dropdowns for Build lists. Every word typed must appear in the item's text. */
export function useListSearch(placeholder: string, filters: FilterDef[] = []) {
  const [q, setQ] = useState('');
  const [f, setF] = useState<Record<string, string>>({});
  const [open, setOpen] = useState(false);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const live = filters.filter((d) => d.options.length > 1 || f[d.key]);
  const on = live.filter((d) => f[d.key]).length;
  /** values: the item's value for each filter key (array = matches if any value matches). */
  const match = (parts: unknown[], values: Record<string, string | string[] | undefined> = {}) =>
    (!words.length || words.every((w) => parts.filter((p) => p != null && p !== '').join(' ').toLowerCase().includes(w))) &&
    live.every((d) => { const want = f[d.key]; if (!want) return true; const v = values[d.key]; return Array.isArray(v) ? v.includes(want) : v === want; });
  const box = (
    <div className="stack tight">
      <div className="row">
        <input className="search" type="search" enterKeyHint="search" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} />
        {live.length > 0 && <button type="button" className={`btn small ${on ? 'primary' : ''}`} onClick={() => setOpen(!open)}>Filter{on ? ` (${on})` : ''}</button>}
      </div>
      {open && live.length > 0 && (
        <div className="grid2">
          {live.map((d) => (
            <label key={d.key} className="field"><span>{d.label}</span>
              <select value={f[d.key] || ''} onChange={(e) => setF({ ...f, [d.key]: e.target.value })}>
                <option value="">All</option>
                {d.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </label>
          ))}
          {on > 0 && <button type="button" className="btn small" onClick={() => setF({})}>Clear filters</button>}
        </div>
      )}
    </div>
  );
  const active = words.length > 0 || on > 0;
  const none = (shown: number, total: number) => (active && total && !shown ? <p className="muted">No matches. Try a different search or clear filters.</p> : null);
  return { box, match, none, active };
}
export const opts = (vals: (string | undefined | null)[]) => [...new Set(vals.filter((v): v is string => !!v))].sort().map((v) => ({ value: v, label: v }));
