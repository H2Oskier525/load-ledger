import { useState } from 'react';
/** Dropdown with a search box, for long lists like rifles. */
export function SearchSelect({ value, options, onChange, placeholder = 'Select…', required }: { value?: string; options: { value: string; label: string }[]; onChange: (v?: string) => void; placeholder?: string; required?: boolean }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const cur = options.find((o) => o.value === value);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = options.filter((o) => words.every((w) => o.label.toLowerCase().includes(w)));
  const pick = (v?: string) => { onChange(v); setOpen(false); setQ(''); };
  return (
    <div className="combo">
      <button type="button" className={`combo-btn ${cur ? '' : 'muted'}`} onClick={() => setOpen(!open)}>{cur?.label || placeholder}<span>▾</span></button>
      <input tabIndex={-1} className="combo-req" required={required} value={value || ''} onChange={() => {}} />
      {open && (
        <div className="picker">
          <input autoFocus placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="results">
            {value && !q && <button type="button" className="result muted" onClick={() => pick(undefined)}>None</button>}
            {hits.map((o) => <button type="button" key={o.value} className={`result ${o.value === value ? 'on' : ''}`} onClick={() => pick(o.value)}>{o.label}</button>)}
            {!hits.length && <p className="muted small">No match.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
