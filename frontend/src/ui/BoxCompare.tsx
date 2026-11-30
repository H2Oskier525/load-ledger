import type { LoadRecipe } from '../data/db';
import { useSettings } from '../lib/settings';
import { vel, velLabel } from '../lib/stats';

/** Factory ammo: measured average vs the velocity printed on the box. */
export function BoxCompare({ load, avg }: { load: LoadRecipe; avg?: number }) {
  const { s } = useSettings();
  const box = load.box_velocity_fps == null ? undefined : Number(load.box_velocity_fps);
  if (!box) return <p className="muted small">Factory ammo · add the box velocity to compare it with your rifle.</p>;
  if (avg === undefined) return <p className="muted small">Box velocity {vel(box, s)} {velLabel(s)}{load.box_barrel_inches ? ` from a ${load.box_barrel_inches}" test barrel` : ''}.</p>;
  const d = avg - box, pct = (d / box) * 100;
  return (
    <p className="small"><span className={`pill ${Math.abs(pct) <= 2 ? 'ok' : 'warn'}`}>{Math.abs(pct) <= 2 ? 'Matches box' : d < 0 ? 'Slower than box' : 'Faster than box'}</span>{' '}
      Your rifle averaged {vel(avg, s)} vs {vel(box, s)} {velLabel(s)} on the box ({d >= 0 ? '+' : '−'}{vel(Math.abs(d), s)}, {pct >= 0 ? '+' : '−'}{Math.abs(pct).toFixed(1)}%){load.box_barrel_inches ? `. Box figure is from a ${load.box_barrel_inches}" test barrel` : ''}.</p>
  );
}
