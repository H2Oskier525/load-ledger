import { useMemo, useState } from 'react';
import { FACTORY_SKUS, factoryMakerList, type FactorySku } from '../catalog/factory';

/**
 * Search the collected factory ammunition list and fill the form from one box.
 * Covers the collected Federal, Hornady, Remington and Winchester rifle SKUs; anything not
 * listed can still be typed in by hand.
 */
export function FactoryPicker({ onPick }: { onPick: (sku: FactorySku) => void }) {
  const [q, setQ] = useState('');
  const hits = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return [];
    return FACTORY_SKUS.filter((s) => {
      const hay = `${s.brand} ${s.line} ${s.cartridge} ${s.bullet} ${s.weight_gr} ${s.item}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    }).slice(0, 8);
  }, [q]);
  return (
    <div className="stack tight">
      <label className="field"><span>Find the box (optional)</span>
        <input value={q} placeholder="Cartridge, bullet, item number…" onChange={(e) => setQ(e.target.value)} />
      </label>
      <p className="muted small">{FACTORY_SKUS.length.toLocaleString()} rifle loads from {factoryMakerList} with published velocity. Pick one to fill in the fields below.</p>
      {q && !hits.length && <p className="muted small">No match. Type the box details in below instead.</p>}
      {hits.map((s) => (
        <div key={s.item} className="card cardrow">
          <div className="grow">
            <div><b>{s.line}</b> <span className="muted small">{s.cartridge}</span></div>
            <div className="muted small">{s.weight_gr} gr {s.bullet} · {s.velocity_fps} fps · #{s.item}</div>
          </div>
          <button type="button" className="btn small primary" onClick={() => {
            onPick(s);
            setQ('');
          }}>Use</button>
        </div>
      ))}
    </div>
  );
}
