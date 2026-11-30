import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SearchSelect } from '../ui/SearchSelect';

export type Field = { name: string; label: string; type?: 'text' | 'number' | 'date' | 'textarea' | 'select'; options?: { value: string; label: string }[]; required?: boolean; searchable?: boolean; step?: string; placeholder?: string };

export function RecordForm<T extends Record<string, any>>({ fields, initial, onSubmit, submitLabel = 'Save', children, autoSave }: { fields: Field[]; initial?: Partial<T>; onSubmit: (v: Partial<T>) => unknown; submitLabel?: string; children?: ReactNode; autoSave?: boolean }) {
  const [v, setV] = useState<Record<string, any>>(initial || {});
  const set = (k: string, x: any) => setV((p) => ({ ...p, [k]: x }));
  // autoSave: save shortly after each change, and right away when leaving the screen, so nothing typed is lost.
  const first = useRef(v), latest = useRef({ v, onSubmit, dirty: false });
  latest.current.v = v; latest.current.onSubmit = onSubmit;
  useEffect(() => {
    if (!autoSave || v === first.current) return;
    latest.current.dirty = true;
    const t = setTimeout(() => { latest.current.dirty = false; onSubmit(v as Partial<T>); }, 600);
    return () => clearTimeout(t);
  }, [v]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { const l = latest.current; if (autoSave && l.dirty) { l.dirty = false; l.onSubmit(l.v as Partial<T>); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); latest.current.dirty = false; await onSubmit(v as Partial<T>); }}>
      {fields.map((f) => (
        <label key={f.name} className="field">
          <span>{f.label}{f.required && ' *'}</span>
          {f.type === 'textarea' ? (
            <textarea value={v[f.name] ?? ''} onChange={(e) => set(f.name, e.target.value)} rows={3} />
          ) : f.type === 'select' && f.searchable ? (
            <SearchSelect value={v[f.name]} options={f.options || []} required={f.required} placeholder="Select…" onChange={(x) => set(f.name, x)} />
          ) : f.type === 'select' ? (
            <select value={v[f.name] ?? ''} required={f.required} onChange={(e) => set(f.name, e.target.value || undefined)}>
              <option value="">—</option>
              {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          ) : (
            <input type={f.type || 'text'} inputMode={f.type === 'number' ? 'decimal' : undefined} step={f.step || (f.type === 'number' ? 'any' : undefined)} placeholder={f.placeholder} required={f.required} value={v[f.name] ?? ''}
              onChange={(e) => set(f.name, f.type === 'number' ? (e.target.value === '' ? undefined : Number(e.target.value)) : e.target.value)} />
          )}
        </label>
      ))}
      {children}
      <button className="btn primary" type="submit">{submitLabel}</button>
    </form>
  );
}
