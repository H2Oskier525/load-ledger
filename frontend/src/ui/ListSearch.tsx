import { useState } from 'react';
/** Search box for Build lists. Every word typed must appear somewhere in the item's text. */
export function useListSearch(placeholder: string) {
  const [q, setQ] = useState('');
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const match = (...parts: unknown[]) => !words.length || words.every((w) => parts.filter((p) => p != null && p !== '').join(' ').toLowerCase().includes(w));
  const box = <input className="search" type="search" placeholder={placeholder} value={q} onChange={(e) => setQ(e.target.value)} />;
  const none = (shown: number, total: number) => (words.length && total && !shown ? <p className="muted">No matches for “{q}”.</p> : null);
  return { box, match, none, active: words.length > 0 };
}
