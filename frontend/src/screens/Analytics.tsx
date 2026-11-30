import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { db, alive } from '../data/db';
import { velocityStats, moa, mil, vel, velSd, group, velLabel } from '../lib/stats';
import { useSettings, useDetail } from '../lib/settings';
import { ViewSwitch } from '../ui/ViewSwitch';
import { componentLabel } from '../ui/ComponentPicker';
import { canonicalCartridge } from '../catalog/catalog';
import { findLadders, componentInsights } from '../lib/insights';
import { LadderCards, ComponentInsights } from '../ui/LadderCards';
import { SampleDataButton } from '../ui/SampleData';
import { ErrorBoundary } from '../ui/ErrorBoundary';

const METRICS = { avg: 'Avg velocity', sd: 'SD', es: 'ES', moa: 'Group size' } as const;
const XS = { powder_charge_grains: 'Charge (gr)', bullet_jump_inches: 'Jump (in)', base_to_ogive_inches: 'CBTO (in)', case_firing_count: 'Case firings' } as const;
const confidence = (n: number) => (n >= 20 ? ['Stronger', 'ok'] : n >= 10 ? ['Reasonable', 'ok'] : n >= 5 ? ['Early look', 'warn'] : ['Too few shots', 'warn']);

import { BoxCompare } from '../ui/BoxCompare';

export default function Analytics() {
  const strings = alive(useLiveQuery(() => db.firing_strings.toArray()));
  const shots = alive(useLiveQuery(() => db.shots.toArray()));
  const loads = alive(useLiveQuery(() => db.load_recipes.toArray()));
  const rifles = alive(useLiveQuery(() => db.rifles.toArray()));
  const sessions = alive(useLiveQuery(() => db.range_sessions.toArray()));
  const comps = alive(useLiveQuery(() => db.components.toArray()));
  const { s } = useSettings();
  const { at, show } = useDetail('analyze');
  const [params] = useSearchParams();
  const [rifle, setRifle] = useState(params.get('rifle') || ''); const [cart, setCart] = useState('');
  const [q, setQ] = useState(params.get('q') || '');
  const [focus, setFocus] = useState(params.get('session') || ''); // a range session id, or '' for everything
  const [tab, setTab] = useState<'' | 'best' | 'ladders' | 'parts' | 'trends'>('');
  const [allLeaders, setAllLeaders] = useState(false);
  const [f2, setF2] = useState({ powder: '', bullet: '', brass: '', min: '', max: '', dist: '' });
  const [y, setY] = useState<keyof typeof METRICS>('sd');
  const [x, setX] = useState<keyof typeof XS>('powder_charge_grains');
  const [rank, setRank] = useState<'sd' | 'group'>('sd');
  const brandOf = (id?: string) => comps.find((c) => c.id === id)?.manufacturer || componentLabel(comps.find((c) => c.id === id));

  const latest = useMemo(() => [...sessions].sort((a, b) => (b.session_date || '').localeCompare(a.session_date || '') || (b.created_at || '').localeCompare(a.created_at || ''))
    .find((z) => strings.some((f) => f.range_session_id === z.id)), [sessions, strings]);
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  const name = (id?: string) => { const c = comps.find((z) => z.id === id); return c ? `${c.manufacturer || ''} ${c.product_name}` : ''; };

  const rows = useMemo(() => strings.map((f) => {
    const load = loads.find((l) => l.id === f.load_recipe_id);
    const v = shots.filter((q) => q.firing_string_id === f.id && !q.is_excluded && q.muzzle_velocity_fps).map((q) => Number(q.muzzle_velocity_fps)).filter(Number.isFinite);
    const st = velocityStats(v);
    const g = s.groupUnit === 'mil' ? mil(f.group_size_inches, f.target_distance_yards) : s.groupUnit === 'in' ? f.group_size_inches : moa(f.group_size_inches, f.target_distance_yards);
    const k = s.velocityUnit === 'mps' ? 0.3048 : 1;
    return { f, load, v, n: st.n, avgRaw: st.avg, sdRaw: st.sd, esRaw: st.es, avg: st.avg && st.avg * k, sd: st.sd && st.sd * k, es: st.es && st.es * k, moa: g, moaRaw: moa(f.group_size_inches, f.target_distance_yards), rifleId: sessions.find((z) => z.id === f.range_session_id)?.rifle_id };
  }).filter((r) => r.load && (!rifle || r.rifleId === rifle) && (!cart || canonicalCartridge(r.load.cartridge) === cart)
    && (!f2.powder || r.load.powder_id === f2.powder) && (!f2.bullet || r.load.bullet_id === f2.bullet) && (!f2.brass || brandOf(r.load.case_id) === f2.brass)
    && (!f2.min || (r.load.powder_charge_grains ?? -1) >= Number(f2.min)) && (!f2.max || (r.load.powder_charge_grains ?? 1e9) <= Number(f2.max))
    && (!f2.dist || r.f.target_distance_yards === Number(f2.dist))
    && (!focus || r.f.range_session_id === focus)
    && (!words.length || (() => {
      const ses = sessions.find((z) => z.id === r.f.range_session_id);
      const hay = [r.load!.name, r.load!.cartridge, r.load!.powder_charge_grains, rifles.find((z) => z.id === r.rifleId)?.name, name(r.load!.powder_id), name(r.load!.bullet_id), name(r.load!.primer_id), name(r.load!.case_id), r.f.label, ses?.range_name, ses?.location, ses?.session_date].join(' ').toLowerCase();
      return words.every((w) => hay.includes(w));
    })())), [strings, shots, loads, rifle, cart, sessions, s, f2, comps, focus, q, rifles]);

  // Per-load summary: all shots across strings combined.
  const leaders = useMemo(() => {
    const by: Record<string, typeof rows> = {};
    rows.forEach((r) => (by[r.load!.id] ||= []).push(r));
    return Object.values(by).map((rs) => {
      const st = velocityStats(rs.flatMap((r) => r.v));
      const gs = rs.map((r) => r.moaRaw).filter((m): m is number => m !== undefined);
      const gIn = rs.map((r) => r.f.group_size_inches).filter((m): m is number => m != null).map(Number);
      return { load: rs[0].load!, strings: rs.length, n: st.n, avg: st.avg, sd: st.sd, es: st.es, groupMoa: gs.length ? gs.reduce((a, b) => a + b, 0) / gs.length : undefined, groupIn: gIn.length ? gIn.reduce((a, b) => a + b, 0) / gIn.length : undefined, dist: rs[0].f.target_distance_yards };
    }).sort((a, b) => (rank === 'sd' ? (a.sd ?? 1e9) - (b.sd ?? 1e9) : (a.groupMoa ?? 1e9) - (b.groupMoa ?? 1e9)));
  }, [rows, rank]);

  const ladders = useMemo(() => { try { return findLadders(rows); } catch (e) { console.error('findLadders', e); return []; } }, [rows]);
  const compIns = useMemo(() => { try { return componentInsights(rows); } catch (e) { console.error('componentInsights', e); return []; } }, [rows]);

  const nf2 = Object.values(f2).filter(Boolean).length;
  const active = !!(q || focus || rifle || cart || nf2);
  const tabs = ([['best', 'Best', show('leaderboard')], ['ladders', 'Ladders', show('nodes')], ['parts', 'Components', show('insights')], ['trends', 'Trends', show('trends') || show('table')]] as const)
    .filter((t) => t[2]).map(([k, l]) => [k, l] as ['best' | 'ladders' | 'parts' | 'trends', string]);
  const cur = tabs.find((t) => t[0] === tab)?.[0] || (ladders.length && tabs.some((t) => t[0] === 'ladders') ? 'ladders' : tabs[0]?.[0]);

  const data = rows.map((r) => ({ x: r.load?.[x], y: r[y], name: r.load?.name })).filter((d) => d.x != null && d.y != null);
  const carts = [...new Set(loads.map((l) => canonicalCartridge(l.cartridge)).filter(Boolean))] as string[];
  const powders = comps.filter((c) => c.type === 'powder'), bullets = comps.filter((c) => c.type === 'bullet');
  const brands = [...new Set(comps.filter((c) => c.type === 'case').map((c) => c.manufacturer || c.product_name))];
  const exportCsv = () => {
    const head = ['load', 'string', 'n', 'avg_fps', 'sd_fps', 'es_fps', 'group_in', 'distance_yd', 'charge_gr', 'jump_in', 'cbto_in', 'case_firings'];
    const body = rows.map((r) => [r.load?.name, r.f.label, r.n, r.avgRaw?.toFixed(1), r.sdRaw?.toFixed(2), r.esRaw?.toFixed(1), r.f.group_size_inches, r.f.target_distance_yards, r.load?.powder_charge_grains, r.load?.bullet_jump_inches, r.load?.base_to_ogive_inches, r.load?.case_firing_count].map((c) => (c ?? '')).join(','));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([[head.join(','), ...body].join('\n')], { type: 'text/csv' })); a.download = 'load-ledger-analysis.csv'; a.click();
  };

  return (
    <div className="stack">
      <h2>Analyze</h2>
      <ViewSwitch screen="analyze" />
      {!strings.length && <div className="card"><b>No range data yet</b><p className="muted small">Load published test results to see how Analyze highlights nodes, SD, groups and component effects.</p><SampleDataButton /></div>}
      <input type="search" className="search" placeholder="Search loads, rifles, powder, bullet, range…" value={q} onChange={(e) => setQ(e.target.value)} />
      <div className="chips scrollx">
        <button className={`pill ${!focus && !rifle ? 'on' : ''}`} onClick={() => { setFocus(''); setRifle(''); }}>Everything</button>
        {latest && <button className={`pill ${focus === latest.id ? 'on' : ''}`} onClick={() => { setFocus(focus === latest.id ? '' : latest.id); setRifle(''); }}>Latest session · {latest.session_date}</button>}
        {focus && focus !== latest?.id && <button className="pill on" onClick={() => setFocus('')}>This session ✕</button>}
        {rifles.filter((r) => strings.some((f) => sessions.find((z) => z.id === f.range_session_id)?.rifle_id === r.id)).map((r) => (
          <button key={r.id} className={`pill ${rifle === r.id ? 'on' : ''}`} onClick={() => { setRifle(rifle === r.id ? '' : r.id); setFocus(''); }}>{r.name}</button>
        ))}
      </div>
      {carts.length > 1 && <select value={cart} onChange={(e) => setCart(e.target.value)}><option value="">All cartridges</option>{carts.map((c) => <option key={c}>{c}</option>)}</select>}
      {show('filters') && (
        <details className="card"><summary>More filters{nf2 ? ` (${nf2} on)` : ''}</summary>
          <div className="grid2">
            <select value={f2.powder} onChange={(e) => setF2({ ...f2, powder: e.target.value })}><option value="">Any powder</option>{powders.map((c) => <option key={c.id} value={c.id}>{componentLabel(c)}</option>)}</select>
            <select value={f2.bullet} onChange={(e) => setF2({ ...f2, bullet: e.target.value })}><option value="">Any bullet</option>{bullets.map((c) => <option key={c.id} value={c.id}>{componentLabel(c)}</option>)}</select>
            <select value={f2.brass} onChange={(e) => setF2({ ...f2, brass: e.target.value })}><option value="">Any brass</option>{brands.map((b) => <option key={b}>{b}</option>)}</select>
            <input type="number" inputMode="numeric" placeholder="Distance (yd)" value={f2.dist} onChange={(e) => setF2({ ...f2, dist: e.target.value })} />
            <input type="number" step="any" placeholder="Min charge (gr)" value={f2.min} onChange={(e) => setF2({ ...f2, min: e.target.value })} />
            <input type="number" step="any" placeholder="Max charge (gr)" value={f2.max} onChange={(e) => setF2({ ...f2, max: e.target.value })} />
          </div>
        </details>
      )}

      {strings.length > 0 && <div className="row small"><span className="muted">{rows.length} string{rows.length === 1 ? '' : 's'} · {leaders.length} load{leaders.length === 1 ? '' : 's'}{ladders.length ? ` · ${ladders.length} ladder${ladders.length === 1 ? '' : 's'}` : ''}</span>
        {active && <button className="btn small" onClick={() => { setQ(''); setFocus(''); setRifle(''); setCart(''); setF2({ powder: '', bullet: '', brass: '', min: '', max: '', dist: '' }); }}>Clear all</button>}</div>}
      {tabs.length > 1 && <div className="seg small sticky">{tabs.map(([k, label]) => <button key={k} className={cur === k ? 'on' : ''} onClick={() => setTab(k)}>{label}</button>)}</div>}

      {show('leaderboard') && cur === 'best' && <section>
        <div className="row"><h3>Which load performed best?</h3>
          <div className="seg small"><button className={rank === 'sd' ? 'on' : ''} onClick={() => setRank('sd')}>Lowest SD</button><button className={rank === 'group' ? 'on' : ''} onClick={() => setRank('group')}>Smallest group</button></div></div>
        {!leaders.length && <p className="muted">Record strings with a load selected to compare loads.</p>}
        {(allLeaders ? leaders : leaders.slice(0, 5)).map((l, i) => { const [c, cls] = confidence(l.n); return (
          <div key={l.load.id} className={`card ${i === 0 ? 'leader' : ''}`}>
            <div className="row"><b>{i === 0 ? 'Current leader · ' : `${i + 1}. `}{l.load.name}</b><span className={`pill ${cls}`}>{c}</span></div>
            <div className="stats"><span>{l.n} shots / {l.strings} strings</span><span>Avg {vel(l.avg, s)} {velLabel(s)}</span><span>SD {velSd(l.sd, s)}</span><span>ES {vel(l.es, s)}</span><span>{s.groupUnit === 'in' ? group(l.groupIn, l.dist, s) : s.groupUnit === 'mil' ? `${l.groupMoa !== undefined ? (l.groupMoa * 0.2909).toFixed(2) : '—'} mil` : `${l.groupMoa?.toFixed(2) ?? '—'} MOA`} avg</span></div>
            {l.load.is_factory && <BoxCompare load={l.load} avg={l.avg} />}
          </div>); })}
        {leaders.length > 5 && <button className="btn small" onClick={() => setAllLeaders(!allLeaders)}>{allLeaders ? 'Show top 5' : `Show all ${leaders.length}`}</button>}
      </section>}

      {show('nodes') && cur === 'ladders' && <section>
        <h3>Ladders: nodes &amp; accuracy</h3>
        <p className="muted small">Each ladder compares velocity nodes (green, where velocity barely changes as charge rises) with group size at every charge (blue bars). Tap a ladder to open it.</p>
        <ErrorBoundary label="Ladders & nodes"><LadderCards ladders={ladders} comps={comps} rifles={rifles} s={s} /></ErrorBoundary>
      </section>}

      {show('insights') && cur === 'parts' && <section>
        <h3>Component insights</h3>
        <ErrorBoundary label="Component insights"><ComponentInsights items={compIns} comps={comps} s={s} /></ErrorBoundary>
      </section>}

      {(show('trends') || show('table')) && cur === 'trends' && <>
        {show('trends') && <><h3>Trends</h3>
        <div className="grid2">
          <select value={y} onChange={(e) => setY(e.target.value as any)}>{Object.entries(METRICS).map(([k, v]) => <option key={k} value={k}>{v} ({k === 'moa' ? s.groupUnit.toUpperCase() : velLabel(s)})</option>)}</select>
          <select value={x} onChange={(e) => setX(e.target.value as any)}>{Object.entries(XS).map(([k, v]) => <option key={k} value={k}>vs {v}</option>)}</select>
        </div>
        <div className="chart">
          {data.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
                <XAxis type="number" dataKey="x" name={XS[x]} domain={['auto', 'auto']} stroke="var(--muted)" />
                <YAxis type="number" dataKey="y" name={METRICS[y]} domain={['auto', 'auto']} stroke="var(--muted)" />
                <Tooltip formatter={(v: any) => (typeof v === 'number' ? v.toFixed(2) : v)} />
                <Scatter data={data} fill="var(--accent)" />
              </ScatterChart>
            </ResponsiveContainer>
          ) : <p className="muted">Not enough data for this chart yet.</p>}
        </div></>}
        {show('table') && <table className="table">
          <thead><tr><th>Load</th><th>n</th>{show('col_avg') && <th>Avg</th>}{show('col_sd') && <th>SD</th>}{show('col_es') && <th>ES</th>}{show('col_group') && <th>Group</th>}</tr></thead>
          <tbody>{rows.map((r) => <tr key={r.f.id}><td>{r.load?.name}{at('full') && <small className="muted"><br />{r.f.label}</small>}</td><td>{r.n}</td>{show('col_avg') && <td>{vel(r.avgRaw, s)}</td>}{show('col_sd') && <td>{velSd(r.sdRaw, s)}</td>}{show('col_es') && <td>{vel(r.esRaw, s)}</td>}{show('col_group') && <td>{group(r.f.group_size_inches, r.f.target_distance_yards, s)}</td>}</tr>)}</tbody>
        </table>}
      </>}
      {show('export') && <button className="btn small" onClick={exportCsv}>Export this view (CSV)</button>}
      <p className="muted small">Patterns in your own recorded data only. Not load advice.</p>
    </div>
  );
}
