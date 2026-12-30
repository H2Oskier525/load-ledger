// Pure analytics on user-entered data. No load recommendations — recordkeeping only.
import type { Settings } from './settings';

/**
 * Numbers can arrive from sync as text (older records and some database columns come back that way).
 * Everything numeric goes through this, so a stray string shows as a value or a dash, never a crash.
 */
export const num = (x: unknown): number | undefined => {
  if (x === undefined || x === null || x === '') return undefined;
  const n = typeof x === 'number' ? x : Number(x);
  return Number.isFinite(n) ? n : undefined;
};

type NumLike = number | string | null | undefined;

export function velocityStats(v: readonly NumLike[]) {
  const nums = v.map(num).filter((x): x is number => x !== undefined);
  const n = nums.length;
  if (!n) return { n: 0, avg: undefined, sd: undefined, es: undefined, min: undefined, max: undefined };
  const avg = nums.reduce((a, b) => a + b, 0) / n;
  const sd = n > 1 ? Math.sqrt(nums.reduce((a, x) => a + (x - avg) ** 2, 0) / (n - 1)) : undefined;
  const min = Math.min(...nums), max = Math.max(...nums);
  return { n, avg, sd, es: max - min, min, max };
}
export const moa = (inches?: NumLike, yards?: NumLike) => { const i = num(inches), y = num(yards); return i && y ? (i * 100) / (y * 1.047) : undefined; };
export const mil = (inches?: NumLike, yards?: NumLike) => { const i = num(inches), y = num(yards); return i && y ? i / (y * 36) * 1000 : undefined; };
export const fmt = (x: NumLike, d = 1) => { const n = num(x); return n === undefined ? '—' : n.toFixed(d); };

export const velLabel = (s: Settings) => (s.velocityUnit === 'mps' ? 'm/s' : 'fps');
export const vel = (fps: NumLike, s: Settings, d = 0) => { const n = num(fps); return fmt(n === undefined ? undefined : s.velocityUnit === 'mps' ? n * 0.3048 : n, d); };
export const velSd = (fps: NumLike, s: Settings) => vel(fps, s, 1);
export function group(inches: NumLike, yards: NumLike, s: Settings) {
  if (s.groupUnit === 'in') return inches === undefined || inches === null ? '—' : `${fmt(inches, 3)}"`;
  if (s.groupUnit === 'mil') return `${fmt(mil(inches, yards), 2)} mil`;
  return `${fmt(moa(inches, yards), 2)} MOA`;
}
export const groupLabel = (s: Settings) => (s.groupUnit === 'in' ? 'Group (in)' : s.groupUnit === 'mil' ? 'Group (mil)' : 'Group (MOA)');
