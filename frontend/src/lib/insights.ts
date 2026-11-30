// Pattern-finding on the user's own recorded data: velocity nodes in charge ladders and
// matched component comparisons. Descriptive only — never a load recommendation.
import type { Component, FiringString, LoadRecipe } from '../data/db';
import { velocityStats, moa } from './stats';

export interface Row { f: FiringString; load?: LoadRecipe; v: number[]; rifleId?: string }
export interface Step { charge: number; n: number; strings: number; avg: number; sd?: number; es?: number; groupMoa?: number; groupIn?: number; dist?: number; loadIds: string[] }
export interface Node { from: number; to: number; center: number; spread: number; perGrain: number; steps: number }
export interface Ladder { key: string; rifleId?: string; load: LoadRecipe; steps: Step[]; slope: number; nodes: Node[]; flattest?: Node; steepest?: Node; bestSd?: Step; bestGroup?: Step; singleShot: boolean; rows: Row[] }

// Synced rows use null for empty values, local rows use undefined; treat both as empty.
const r3 = (x?: number | null) => (x == null || !Number.isFinite(Number(x)) ? '' : Number(x).toFixed(3));
/** Everything about a load except the charge (and optionally one component type). */
export const familyKey = (rifleId: string | undefined, l: LoadRecipe, omit?: 'bullet' | 'powder' | 'primer' | 'case') =>
  [rifleId || l.rifle_id, l.cartridge, omit !== 'bullet' && l.bullet_id, omit !== 'powder' && l.powder_id, omit !== 'primer' && l.primer_id, omit !== 'case' && l.case_id, r3(l.bullet_jump_inches), r3(l.base_to_ogive_inches)].join('|');

const mean = (a: number[]) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : undefined);

export function stepsOf(rows: Row[]): Step[] {
  const by = new Map<number, Row[]>();
  rows.forEach((r) => { const c = Number(r.load?.powder_charge_grains); if (r.load?.powder_charge_grains != null && Number.isFinite(c) && r.v.length) by.set(c, [...(by.get(c) || []), r]); });
  return [...by.entries()].sort((a, b) => a[0] - b[0]).map(([charge, rs]) => {
    const st = velocityStats(rs.flatMap((r) => r.v));
    const gm = rs.map((r) => moa(r.f.group_size_inches, r.f.target_distance_yards)).filter((x): x is number => x !== undefined);
    const gi = rs.map((r) => r.f.group_size_inches).filter((x): x is number => x != null && Number.isFinite(Number(x))).map(Number);
    return { charge, n: st.n, strings: rs.length, avg: st.avg!, sd: st.sd, es: st.n > 1 ? st.es : undefined, groupMoa: mean(gm), groupIn: mean(gi), dist: rs[0].f.target_distance_yards, loadIds: [...new Set(rs.map((r) => r.load!.id))] };
  });
}

/** Flat stretches in velocity vs charge. A window of 3+ consecutive steps whose velocity spread per grain
 *  is under half the ladder's overall fps-per-grain counts as a node; overlapping windows merge. */
export function findNodes(steps: Step[]) {
  const n = steps.length;
  const xs = steps.map((s) => s.charge), ys = steps.map((s) => s.avg);
  const mx = mean(xs)!, my = mean(ys)!;
  const slope = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / (xs.reduce((a, x) => a + (x - mx) ** 2, 0) || 1);
  const win = (i: number, j: number): Node => {
    const vs = ys.slice(i, j + 1); const spread = Math.max(...vs) - Math.min(...vs); const span = xs[j] - xs[i];
    return { from: xs[i], to: xs[j], center: Math.round(((xs[i] + xs[j]) / 2) * 100) / 100, spread, perGrain: span ? spread / span : Infinity, steps: j - i + 1 };
  };
  const windows: Node[] = [];
  for (let i = 0; i + 2 < n; i++) windows.push(win(i, i + 2));
  const flat = windows.filter((w) => slope > 0 && w.perGrain <= slope * 0.65);
  const nodes: Node[] = [];
  flat.forEach((w) => {
    const last = nodes[nodes.length - 1];
    if (last && w.from <= last.to) { const i = xs.indexOf(last.from), j = xs.indexOf(w.to); nodes[nodes.length - 1] = win(i, j); }
    else nodes.push(w);
  });
  // A merged node must still be flat overall; otherwise keep its flattest 3-step core.
  const final = nodes.map((nd) => (nd.perGrain <= slope * 0.65 ? nd : windows.filter((w) => w.from >= nd.from && w.to <= nd.to).sort((a, b) => a.perGrain - b.perGrain)[0]));
  final.sort((a, b) => a.perGrain - b.perGrain);
  const byFlat = [...windows].sort((a, b) => a.perGrain - b.perGrain);
  return { slope, nodes: final, flattest: byFlat[0], steepest: byFlat[byFlat.length - 1] };
}

/** Ladders group by what matters most for a firearm: rifle, cartridge, bullet and powder.
 *  Primer, brass and seating can vary inside a ladder; the card lets the user filter them. */
export const ladderKey = (rifleId: string | undefined, l: LoadRecipe) => [rifleId || l.rifle_id, l.cartridge, l.bullet_id, l.powder_id].join('|');
export const seatKey = (l: LoadRecipe) => [r3(l.bullet_jump_inches), r3(l.base_to_ogive_inches)].join('|');

export function buildLadder(key: string, rs: Row[], min = 3): Ladder | undefined {
  const steps = stepsOf(rs);
  if (steps.length < min) return undefined;
  const found = findNodes(steps);
  const { slope, flattest, steepest } = found;
  const nodes = steps.length >= 4 ? found.nodes : []; // 3 charges is enough to chart, not to call a node
  const withSd = steps.filter((s) => s.sd !== undefined && s.n >= 3);
  const withG = steps.filter((s) => s.groupMoa !== undefined);
  return {
    key, rifleId: rs[0].rifleId, load: rs[0].load!, steps, slope, nodes, flattest, steepest, rows: rs,
    bestSd: withSd.sort((a, b) => a.sd! - b.sd!)[0], bestGroup: withG.sort((a, b) => a.groupMoa! - b.groupMoa!)[0],
    singleShot: steps.every((s) => s.n === 1),
  };
}

export function findLadders(rows: Row[]): Ladder[] {
  const fam = new Map<string, Row[]>();
  rows.forEach((r) => { if (r.load && r.load.powder_charge_grains != null) { const k = ladderKey(r.rifleId, r.load); fam.set(k, [...(fam.get(k) || []), r]); } });
  const out: Ladder[] = [];
  fam.forEach((rs, key) => { const l = buildLadder(key, rs); if (l) out.push(l); });
  return out.sort((a, b) => b.steps.length - a.steps.length);
}

export type CompType = 'primer' | 'case' | 'powder' | 'bullet';
export interface CompInsight { type: CompType; componentId: string; tests: number; wins: number; sdDelta?: number; groupDelta?: number; shots: number; vsIds: string[] }

/** Matched comparisons: strings that share rifle, cartridge, the other components and charge (powder
 *  comparisons ignore charge and use each powder's lowest-SD step). Each component's SD and group are
 *  compared with the average of the alternatives tested alongside it. */
export function componentInsights(rows: Row[]): CompInsight[] {
  const types: CompType[] = ['primer', 'case', 'powder', 'bullet'];
  const res = new Map<string, CompInsight>();
  for (const t of types) {
    const field = `${t}_id` as 'primer_id' | 'case_id' | 'powder_id' | 'bullet_id';
    const ctx = new Map<string, Row[]>();
    rows.forEach((r) => {
      if (!r.load?.[field] || !r.v.length) return;
      const k = familyKey(r.rifleId, r.load, t) + (t === 'powder' ? '' : `|${r.load.powder_charge_grains ?? ''}`);
      ctx.set(k, [...(ctx.get(k) || []), r]);
    });
    ctx.forEach((rs) => {
      const byComp = new Map<string, Row[]>();
      rs.forEach((r) => byComp.set(r.load![field]!, [...(byComp.get(r.load![field]!) || []), r]));
      if (byComp.size < 2) return;
      const summ = [...byComp.entries()].map(([id, cr]) => {
        let pick = cr;
        if (t === 'powder') { const st = stepsOf(cr).filter((s) => s.sd !== undefined && s.n >= 3).sort((a, b) => a.sd! - b.sd!)[0]; pick = st ? cr.filter((r) => Number(r.load!.powder_charge_grains) === st.charge) : []; }
        const st = velocityStats(pick.flatMap((r) => r.v));
        const g = mean(pick.map((r) => moa(r.f.group_size_inches, r.f.target_distance_yards)).filter((x): x is number => x !== undefined));
        return { id, sd: st.n >= 3 ? st.sd : undefined, g, n: st.n };
      });
      const sdVals = summ.filter((x) => x.sd !== undefined);
      const bestSd = sdVals.length > 1 ? [...sdVals].sort((a, b) => a.sd! - b.sd!)[0].id : undefined;
      summ.forEach((x) => {
        const others = summ.filter((o) => o.id !== x.id);
        const oSd = mean(others.map((o) => o.sd).filter((v): v is number => v !== undefined));
        const oG = mean(others.map((o) => o.g).filter((v): v is number => v !== undefined));
        if (x.sd === undefined && x.g === undefined) return;
        const k = `${t}:${x.id}`;
        const cur = res.get(k) || { type: t, componentId: x.id, tests: 0, wins: 0, shots: 0, vsIds: [] as string[], sdDelta: undefined as number | undefined, groupDelta: undefined as number | undefined, _sd: [] as number[], _g: [] as number[] } as CompInsight & { _sd: number[]; _g: number[] };
        const c = cur as CompInsight & { _sd: number[]; _g: number[] };
        c.tests += 1; c.shots += x.n; if (bestSd === x.id) c.wins += 1;
        if (x.sd !== undefined && oSd !== undefined) c._sd.push(x.sd - oSd);
        if (x.g !== undefined && oG !== undefined) c._g.push(x.g - oG);
        others.forEach((o) => { if (!c.vsIds.includes(o.id)) c.vsIds.push(o.id); });
        c.sdDelta = mean(c._sd); c.groupDelta = mean(c._g);
        res.set(k, c);
      });
    });
  }
  return [...res.values()].sort((a, b) => (a.sdDelta ?? 0) - (b.sdDelta ?? 0));
}

export const compName = (comps: Component[], id: string) => { const c = comps.find((x) => x.id === id); return c ? [c.manufacturer, c.product_name].filter(Boolean).join(' ') : 'Unknown'; };
