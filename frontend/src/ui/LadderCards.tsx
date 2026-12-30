import { useState } from 'react';
import { ResponsiveContainer, ComposedChart, Line, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceArea, ReferenceDot } from 'recharts';
import type { Component, Rifle } from '../data/db';
import { type Ladder, type Step, type CompInsight, compName, buildLadder, seatKey } from '../lib/insights';
import { vel, velSd, velLabel, num } from '../lib/stats';
import type { Settings } from '../lib/settings';

const g2 = (x: number) => x.toFixed(x < 1 ? 2 : 1);
const range = (a: number, b: number) => (a === b ? `${a} gr` : `${a}–${b} gr`);

export function LadderCards({ ladders, comps, rifles, s }: { ladders: Ladder[]; comps: Component[]; rifles: Rifle[]; s: Settings }) {
  if (!ladders.length) return <p className="muted">No charge ladders yet. A ladder is 3 or more charges with the same rifle, bullet and powder. If primer, brass or seating depth changed, you can filter them on the ladder. Record each charge as its own load and string. Velocity nodes are flagged once a ladder has 4 or more charges.</p>;
  return <>{ladders.map((l) => <LadderCard key={l.key + (ladders.length <= 2 ? ":open" : "")} l={l} comps={comps} rifle={rifles.find((r) => r.id === l.rifleId)} s={s} startOpen={ladders.length <= 2} />)}</>;
}

type Fk = 'primer' | 'case' | 'seat';
const seatLabel = (k: string) => { const [j, b] = k.split('|'); return [j && `${j}" jump`, b && `${b}" CBTO`].filter(Boolean).join(' · ') || 'Not recorded'; };

/** Rifle, bullet and powder define the ladder; primer, brass and seating can be filtered out. */
function LadderCard({ l: all, comps, rifle, s, startOpen }: { l: Ladder; comps: Component[]; rifle?: Rifle; s: Settings; startOpen: boolean }) {
  const [f, setF] = useState<Partial<Record<Fk, string>>>({});
  const val = (k: Fk, r: Ladder['rows'][number]) => (k === 'seat' ? seatKey(r.load!) : (k === 'primer' ? r.load!.primer_id : r.load!.case_id) || '');
  const name = (k: Fk, v: string) => { if (k === 'seat') return seatLabel(v); if (!v) return 'Not recorded'; const n = compName(comps, v); return n === 'Unknown' ? `Deleted ${k === 'case' ? 'brass' : 'primer'}` : n; };
  const dims = (['primer', 'case', 'seat'] as Fk[]).map((k) => ({ k, label: { primer: 'Primer', case: 'Brass', seat: 'Seating' }[k], opts: [...new Set(all.rows.map((r) => val(k, r)))] })).filter((d) => d.opts.length > 1);
  const rows = all.rows.filter((r) => dims.every((d) => !f[d.k] || val(d.k, r) === f[d.k]));
  const l = Object.values(f).some(Boolean) ? buildLadder(all.key, rows, 1) : all;
  return (
    <LadderView l={l} all={all} comps={comps} rifle={rifle} s={s} startOpen={startOpen} filters={dims.length > 0 && (
      <div className="ladder-filters">
        <p className="muted small">This ladder mixes {dims.map((d) => `${d.opts.length} ${d.label.toLowerCase()}${d.k === 'seat' ? ' depths' : d.k === 'case' ? ' types' : 's'}`).join(', ')}. Filter to one to compare like with like.</p>
        <div className="grid2">{dims.map((d) => (
          <label key={d.k} className="field"><span>{d.label}</span>
            <select value={f[d.k] || ''} onChange={(e) => setF({ ...f, [d.k]: e.target.value || undefined })}>
              <option value="">All ({d.opts.length})</option>
              {d.opts.map((o) => <option key={o} value={o}>{name(d.k, o)}</option>)}
            </select></label>))}</div>
      </div>)} />
  );
}

function LadderView({ l: lf, all, comps, rifle, s, startOpen, filters }: { l?: Ladder; all: Ladder; comps: Component[]; rifle?: Rifle; s: Settings; startOpen: boolean; filters: React.ReactNode }) {
  const [open, setOpen] = useState(startOpen);
  if (!lf) return (
    <div className="card ladder">
      <button className="ladder-head" onClick={() => setOpen(!open)} aria-expanded={open}><span className="row"><b>{[compName(comps, all.load.powder_id!), compName(comps, all.load.bullet_id!)].join(' · ')}</b><span className="pill">0 charges {open ? '▴' : '▾'}</span></span></button>
      {open && <>{filters}<p className="muted">No strings match these filters.</p></>}
    </div>);
  const l = lf;
  const c = (id?: string) => (id ? compName(comps, id) : undefined);
  const first = l.steps[0], last = l.steps[l.steps.length - 1];
  const nMin = Math.min(...l.steps.map((x) => x.n)), nMax = Math.max(...l.steps.map((x) => x.n));
  const shotsPer = l.singleShot ? '1 shot each' : nMin === nMax ? `${nMin} shots each` : `${nMin}–${nMax} shots each`;
  const k = s.velocityUnit === 'mps' ? 0.3048 : 1;
  // Accuracy in the user's group unit.
  const gU = s.groupUnit === 'mil' ? 'mil' : s.groupUnit === 'in' ? 'in' : 'MOA';
  const gv = (x: Step) => (s.groupUnit === 'in' ? x.groupIn : x.groupMoa === undefined ? undefined : s.groupUnit === 'mil' ? x.groupMoa * 0.2909 : x.groupMoa);
  const gTxt = (x?: number) => { const n = num(x); return n === undefined ? '—' : gU === 'in' ? `${n.toFixed(3)}"` : `${n.toFixed(2)} ${gU}`; };
  const withG = l.steps.filter((x) => gv(x) !== undefined);
  const hasG = withG.length > 0;
  const data = l.steps.map((x) => ({ charge: x.charge, v: x.avg * k, sd: x.sd, g: gv(x) }));
  const top = l.nodes[0];
  const inNode = (c: number) => l.nodes.some((nd) => nd.from <= c && c <= nd.to);
  const avgG = (xs: Step[]) => { const v = xs.map(gv).filter((z): z is number => z !== undefined); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : undefined; };
  const gIn = avgG(withG.filter((x) => inNode(x.charge))), gOut = avgG(withG.filter((x) => !inNode(x.charge)));
  // Accuracy window: 3 neighboring charges with the smallest average group (the idea behind OCW).
  let accWin: { from: number; to: number; g: number } | undefined;
  for (let i = 0; i + 2 < l.steps.length; i++) {
    const w = l.steps.slice(i, i + 3); if (w.some((x) => gv(x) === undefined)) continue;
    const g = avgG(w)!; if (!accWin || g < accWin.g) accWin = { from: w[0].charge, to: w[2].charge, g };
  }
  const overlap = (a?: { from: number; to: number }, b?: { from: number; to: number }) => !!a && !!b && a.from <= b.to && b.from <= a.to;
  const bestG = l.bestGroup;
  const per01 = l.slope / 10;
  return (
    <div className="card ladder">
      <button className="ladder-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="row"><b>{[c(l.load.powder_id), c(l.load.bullet_id)].filter(Boolean).join(' · ') || l.load.name}</b><span className="pill">{l.steps.length} charges {open ? '▴' : '▾'}</span></span>
        {!open && <span className="muted small">{[rifle?.name, range(first.charge, last.charge), top ? `node ${range(top.from, top.to)}` : 'no clear node', bestG ? `tightest ${bestG.charge} gr (${gTxt(gv(bestG))})` : 'no groups', l.bestSd && `lowest SD ${l.bestSd.charge} gr`].filter(Boolean).join(' · ')}</span>}
      </button>
      {open && <>
      {filters}
      <div className="muted small">{[rifle?.name, l.load.cartridge, ...(['primer_id', 'case_id'] as const).map((k) => (new Set(l.rows.map((r) => r.load![k])).size === 1 ? c(l.load[k]) : undefined))].filter(Boolean).join(' · ')}</div>
      <div className="muted small">{range(first.charge, last.charge)} · {shotsPer} · about {vel(per01, s)} {velLabel(s)} per 0.1 gr on average</div>
      <div className="chart">
        <ResponsiveContainer width="100%" height={220}>
          <ComposedChart data={data} margin={{ top: 10, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
            <XAxis type="number" dataKey="charge" domain={['dataMin', 'dataMax']} padding={{ left: 10, right: 10 }} stroke="var(--muted)" tickFormatter={(x) => `${x}`} />
            <YAxis yAxisId="v" domain={['auto', 'auto']} stroke="var(--muted)" width={44} />
            {hasG && <YAxis yAxisId="g" orientation="right" domain={[0, 'auto']} stroke="var(--muted)" width={36} tickFormatter={(x) => (gU === 'in' ? x.toFixed(1) : x.toFixed(1))} />}
            <Tooltip formatter={(v: any, n: any) => [typeof v === 'number' ? (n === 'g' ? gTxt(v) : v.toFixed(n === 'sd' ? 1 : 0)) : v, n === 'v' ? `Avg ${velLabel(s)}` : n === 'g' ? 'Group' : 'SD']} labelFormatter={(x) => `${x} gr`} />
            {l.nodes.map((nd, i) => <ReferenceArea key={i} yAxisId="v" x1={nd.from} x2={nd.to} fill="var(--ok, #3fb950)" fillOpacity={i === 0 ? 0.25 : 0.12} />)}
            {l.steepest && <ReferenceArea yAxisId="v" x1={l.steepest.from} x2={l.steepest.to} fill="var(--warn, #d29922)" fillOpacity={0.12} />}
            {hasG && <Bar yAxisId="g" dataKey="g" fill="#58a6ff" fillOpacity={0.55} barSize={10} isAnimationActive={false} />}
            <Line yAxisId="v" type="linear" dataKey="v" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
            {l.bestSd && <ReferenceDot yAxisId="v" x={l.bestSd.charge} y={l.bestSd.avg * k} r={6} fill="none" stroke="var(--accent)" strokeWidth={2} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="legend small"><span><i style={{ background: 'var(--accent)' }} />Velocity</span>{hasG && <span><i style={{ background: '#58a6ff' }} />Group size ({gU})</span>}<span><i style={{ background: 'var(--ok)' }} />Node</span><span><i style={{ background: 'var(--warn)' }} />Biggest jump</span></div>
      <table className="table ladder-table">
        <thead><tr><th>Charge</th><th>Avg</th><th>SD</th><th>Group</th><th></th></tr></thead>
        <tbody>{l.steps.map((x) => (
          <tr key={x.charge} className={inNode(x.charge) ? 'in-node' : ''}>
            <td>{x.charge}</td><td>{vel(x.avg, s)}</td><td>{x.sd === undefined ? '—' : velSd(x.sd, s)}</td><td>{gTxt(gv(x))}</td>
            <td><span className="tags">{inNode(x.charge) && <span className="pill ok">node</span>}{bestG?.charge === x.charge && <span className="pill">tightest</span>}{l.bestSd?.charge === x.charge && <span className="pill">low SD</span>}</span></td>
          </tr>))}</tbody>
      </table>
      <h4>Accuracy</h4>
      <ul className="insights">
        {!hasG && <li className="muted">No group sizes recorded on this ladder. Add the group size to each string to compare accuracy against the nodes.</li>}
        {bestG && <li><span className="pill">Tightest group</span> {bestG.charge} gr: {gTxt(gv(bestG))}{bestG.groupIn !== undefined && gU !== 'in' && ` (${bestG.groupIn.toFixed(3)}" at ${bestG.dist ?? '?'} yd)`}, {inNode(bestG.charge) ? <b>inside a velocity node</b> : 'outside the velocity nodes'}.</li>}
        {accWin && withG.length >= 4 && <li><span className="pill">Best accuracy window</span> {range(accWin.from, accWin.to)}: groups averaged {gTxt(accWin.g)} across 3 neighboring charges{l.nodes.length ? (l.nodes.some((nd) => overlap(nd, accWin)) ? ', and it overlaps a velocity node.' : ', but it does not overlap a velocity node.') : '.'}</li>}
        {gIn !== undefined && gOut !== undefined && <li><span className={`pill ${gIn < gOut ? 'ok' : 'warn'}`}>{gIn < gOut ? 'Nodes shot tighter' : 'Nodes not tighter'}</span> Groups averaged {gTxt(gIn)} inside nodes vs {gTxt(gOut)} outside.</li>}
        {hasG && withG.length < l.steps.length && <li className="muted small">{l.steps.length - withG.length} of {l.steps.length} charges have no group size.</li>}
      </ul>
      <h4>Velocity</h4>
      <ul className="insights">
        {l.nodes.length ? l.nodes.map((nd, i) => (
          <li key={i}><span className="pill ok">{i === 0 ? 'Flattest node' : `Node ${i + 1}`}</span> {range(nd.from, nd.to)} (center {nd.center} gr): velocity moved only {vel(nd.spread * k, s)} {velLabel(s)} across {nd.steps} charges, {g2(nd.perGrain / Math.max(l.slope, 1) * 100)}% of this ladder's usual rate.</li>
        )) : l.steps.length < 4 ? <li><span className="pill">Too few charges for nodes</span> Shoot at least 4 different charges to look for a velocity node. This ladder has {l.steps.length}.</li> : l.flattest && <li><span className="pill">No clear node</span> Flattest stretch is {range(l.flattest.from, l.flattest.to)} ({vel(l.flattest.spread * k, s)} {velLabel(s)}), which isn't flat enough compared with the rest of the ladder.</li>}
        {l.steepest && <li><span className="pill warn">Biggest jump</span> {range(l.steepest.from, l.steepest.to)}: {vel(l.steepest.spread * k, s)} {velLabel(s)} change. Charges here are the most sensitive to small powder variations.</li>}
        {l.bestSd && <li><span className="pill">Lowest SD</span> {l.bestSd.charge} gr: SD {velSd(l.bestSd.sd, s)} {velLabel(s)} over {l.bestSd.n} shots{l.bestSd.es !== undefined && `, ES ${vel(l.bestSd.es * k, s)}`}.</li>}
        {top && l.bestSd && top.from <= l.bestSd.charge && l.bestSd.charge <= top.to && <li><span className="pill ok">Agrees</span> The lowest-SD charge sits inside the flattest node.</li>}
        {l.singleShot && <li className="muted small">One shot per charge: one bad shot can create or hide a node. Confirm a node with 5+ shot strings before trusting it.</li>}
      </ul>
      </>}
    </div>
  );
}

const TYPE: Record<CompInsight['type'], string> = { primer: 'Primer', case: 'Brass', powder: 'Powder', bullet: 'Bullet' };

export function ComponentInsights({ items, comps, s }: { items: CompInsight[]; comps: Component[]; s: Settings }) {
  if (!items.length) return <p className="muted">No matched comparisons yet. To see whether a component helps, change only that component (same rifle, load and charge) and shoot 5+ shots with each.</p>;
  const order: CompInsight['type'][] = ['primer', 'case', 'powder', 'bullet'];
  return <>{order.filter((t) => items.some((i) => i.type === t)).map((t) => (
    <div key={t} className="card">
      <b>{TYPE[t]}</b>
      <ul className="insights">
        {items.filter((i) => i.type === t).map((i) => {
          const helps = (i.sdDelta ?? 0) < -0.5, hurts = (i.sdDelta ?? 0) > 0.5;
          const conf = i.tests >= 3 && i.shots >= 15 ? ['Repeated', 'ok'] : i.shots >= 10 ? ['Early look', 'warn'] : ['Too few shots', 'warn'];
          return (
            <li key={i.componentId}>
              <span className={`pill ${helps ? 'ok' : hurts ? 'warn' : ''}`}>{helps ? 'Helped' : hurts ? 'Hurt' : 'No clear effect'}</span> <b>{compName(comps, i.componentId)}</b>:{' '}
              {i.sdDelta !== undefined && <>SD {i.sdDelta < 0 ? 'lower' : 'higher'} by {velSd(Math.abs(i.sdDelta), s)} {velLabel(s)}</>}
              {i.sdDelta !== undefined && i.groupDelta !== undefined && ', '}
              {i.groupDelta !== undefined && <>groups {i.groupDelta < 0 ? 'smaller' : 'larger'} by {Math.abs(i.groupDelta).toFixed(2)} MOA</>}
              {' '}vs {i.vsIds.length === 1 ? compName(comps, i.vsIds[0]) : `${i.vsIds.length} alternatives`} · lowest SD in {i.wins} of {i.tests} matched test{i.tests === 1 ? '' : 's'} · {i.shots} shots <span className={`pill ${conf[1]}`}>{conf[0]}</span>
            </li>
          );
        })}
      </ul>
    </div>
  ))}<p className="muted small">Matched test = same rifle, cartridge, other components and charge; only this component changed. Powders are compared at each powder's lowest-SD charge.</p></>;
}
