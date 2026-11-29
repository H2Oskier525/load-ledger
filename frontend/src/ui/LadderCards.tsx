import { useState } from 'react';
import { ResponsiveContainer, ComposedChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceArea, ReferenceDot } from 'recharts';
import type { Component, Rifle } from '../data/db';
import { type Ladder, type CompInsight, compName } from '../lib/insights';
import { vel, velSd, velLabel } from '../lib/stats';
import type { Settings } from '../lib/settings';

const g2 = (x: number) => x.toFixed(x < 1 ? 2 : 1);
const range = (a: number, b: number) => (a === b ? `${a} gr` : `${a}–${b} gr`);

export function LadderCards({ ladders, comps, rifles, s }: { ladders: Ladder[]; comps: Component[]; rifles: Rifle[]; s: Settings }) {
  if (!ladders.length) return <p className="muted">No charge ladders yet. A ladder is 4 or more charges of the same load (same rifle, bullet, powder, primer, brass and seating depth). Record each charge as its own load and string.</p>;
  return <>{ladders.map((l) => <LadderCard key={l.key} l={l} comps={comps} rifle={rifles.find((r) => r.id === l.rifleId)} s={s} startOpen={ladders.length <= 2} />)}</>;
}

function LadderCard({ l, comps, rifle, s, startOpen }: { l: Ladder; comps: Component[]; rifle?: Rifle; s: Settings; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const c = (id?: string) => (id ? compName(comps, id) : undefined);
  const first = l.steps[0], last = l.steps[l.steps.length - 1];
  const shotsPer = l.singleShot ? '1 shot each' : `${Math.min(...l.steps.map((x) => x.n))}–${Math.max(...l.steps.map((x) => x.n))} shots each`;
  const k = s.velocityUnit === 'mps' ? 0.3048 : 1;
  const data = l.steps.map((x) => ({ charge: x.charge, v: x.avg * k, sd: x.sd }));
  const top = l.nodes[0];
  const per01 = l.slope / 10;
  return (
    <div className="card ladder">
      <button className="ladder-head" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="row"><b>{[c(l.load.powder_id), c(l.load.bullet_id)].filter(Boolean).join(' · ') || l.load.name}</b><span className="pill">{l.steps.length} charges {open ? '▴' : '▾'}</span></span>
        {!open && <span className="muted small">{[rifle?.name, range(first.charge, last.charge), top ? `node ${range(top.from, top.to)}` : 'no clear node', l.bestSd && `lowest SD ${l.bestSd.charge} gr`].filter(Boolean).join(' · ')}</span>}
      </button>
      {open && <>
      <div className="muted small">{[rifle?.name, l.load.cartridge, c(l.load.primer_id), c(l.load.case_id)].filter(Boolean).join(' · ')}</div>
      <div className="muted small">{range(first.charge, last.charge)} · {shotsPer} · about {vel(per01, s)} {velLabel(s)} per 0.1 gr on average</div>
      <div className="chart">
        <ResponsiveContainer width="100%" height={220}>
          <ComposedChart data={data} margin={{ top: 10, right: 12, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
            <XAxis type="number" dataKey="charge" domain={['dataMin', 'dataMax']} stroke="var(--muted)" tickFormatter={(x) => `${x}`} />
            <YAxis domain={['auto', 'auto']} stroke="var(--muted)" width={48} />
            <Tooltip formatter={(v: any, n: any) => [typeof v === 'number' ? v.toFixed(n === 'sd' ? 1 : 0) : v, n === 'v' ? `Avg ${velLabel(s)}` : 'SD']} labelFormatter={(x) => `${x} gr`} />
            {l.nodes.map((nd, i) => <ReferenceArea key={i} x1={nd.from} x2={nd.to} fill="var(--ok, #3fb950)" fillOpacity={i === 0 ? 0.25 : 0.12} />)}
            {l.steepest && <ReferenceArea x1={l.steepest.from} x2={l.steepest.to} fill="var(--warn, #d29922)" fillOpacity={0.12} />}
            <Line type="linear" dataKey="v" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
            {l.bestSd && <ReferenceDot x={l.bestSd.charge} y={l.bestSd.avg * k} r={6} fill="none" stroke="var(--accent)" strokeWidth={2} />}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <ul className="insights">
        {l.nodes.length ? l.nodes.map((nd, i) => (
          <li key={i}><span className="pill ok">{i === 0 ? 'Flattest node' : `Node ${i + 1}`}</span> {range(nd.from, nd.to)} (center {nd.center} gr): velocity moved only {vel(nd.spread * k, s)} {velLabel(s)} across {nd.steps} charges, {g2(nd.perGrain / Math.max(l.slope, 1) * 100)}% of this ladder's usual rate.</li>
        )) : l.flattest && <li><span className="pill">No clear node</span> Flattest stretch is {range(l.flattest.from, l.flattest.to)} ({vel(l.flattest.spread * k, s)} {velLabel(s)}), which isn't flat enough compared with the rest of the ladder.</li>}
        {l.steepest && <li><span className="pill warn">Biggest jump</span> {range(l.steepest.from, l.steepest.to)}: {vel(l.steepest.spread * k, s)} {velLabel(s)} change. Charges here are the most sensitive to small powder variations.</li>}
        {l.bestSd && <li><span className="pill">Lowest SD</span> {l.bestSd.charge} gr: SD {velSd(l.bestSd.sd, s)} {velLabel(s)} over {l.bestSd.n} shots{l.bestSd.es !== undefined && `, ES ${vel(l.bestSd.es * k, s)}`}.</li>}
        {l.bestGroup && <li><span className="pill">Tightest group</span> {l.bestGroup.charge} gr: {l.bestGroup.groupMoa!.toFixed(2)} MOA{l.bestGroup.groupIn !== undefined && ` (${l.bestGroup.groupIn.toFixed(3)}" at ${l.bestGroup.dist ?? '?'} yd)`}.</li>}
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
