import { useEffect, useRef, useState } from 'react';

/**
 * In-app replacements for window.confirm / window.prompt.
 * Browser pop-ups can be silenced by the user ("suppress messages"), after which they
 * return false/null instantly and nothing can be deleted until the browser restarts.
 */
type Req = { kind: 'confirm' | 'text'; message: string; ok: string; initial?: string; resolve: (v: any) => void };
let push: ((r: Req) => void) | null = null;
const queue: Req[] = [];
const send = (r: Req) => (push ? push(r) : queue.push(r));

export const ask = (message: string, ok = message.toLowerCase().startsWith('delete') ? 'Delete' : 'OK') =>
  new Promise<boolean>((resolve) => send({ kind: 'confirm', message, ok, resolve }));
export const askText = (message: string, initial = '') =>
  new Promise<string | null>((resolve) => send({ kind: 'text', message, ok: 'Save', initial, resolve }));

export function DialogHost() {
  const [cur, setCur] = useState<Req | null>(null);
  const [text, setText] = useState('');
  const pending = useRef<Req[]>(queue);
  useEffect(() => {
    push = (r) => { pending.current.push(r); setCur((c) => c || next()); };
    setCur((c) => c || next());
    return () => { push = null; };
  }, []);
  const next = () => { const r = pending.current.shift() || null; if (r) setText(r.initial || ''); return r; };
  if (!cur) return null;
  const done = (v: any) => { cur.resolve(v); setCur(next()); };
  const danger = cur.ok === 'Delete';
  return (
    <div className="dialog-back" onClick={() => done(cur.kind === 'confirm' ? false : null)}>
      <form className="dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); done(cur.kind === 'confirm' ? true : text); }}>
        <p>{cur.message}</p>
        {cur.kind === 'text' && <input autoFocus value={text} onChange={(e) => setText(e.target.value)} />}
        <div className="dialog-btns">
          <button type="button" className="btn" onClick={() => done(cur.kind === 'confirm' ? false : null)}>Cancel</button>
          <button className={`btn ${danger ? 'danger' : 'primary'}`} autoFocus={cur.kind === 'confirm'}>{cur.ok}</button>
        </div>
      </form>
    </div>
  );
}
