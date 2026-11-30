import type { CatalogItem, CatalogType } from '../catalog/catalog';

// Filters for the reference library, picked per component type.
export interface CatFilter { maker?: string; kind?: string; size?: string; weight?: string; sort?: string }

const WEIGHTS: [string, number, number][] = [['Under 60 gr', 0, 60], ['60–99 gr', 60, 100], ['100–139 gr', 100, 140], ['140–179 gr', 140, 180], ['180–219 gr', 180, 220], ['220 gr and up', 220, 1e9]];
const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b));

export function catalogMatch(type: CatalogType, i: CatalogItem, f: CatFilter) {
  if (f.maker && i.manufacturer !== f.maker) return false;
  if (type === 'bullet' && f.kind && i.bullet_type !== f.kind) return false;
  if (type === 'bullet' && f.weight) { const w = WEIGHTS.find((x) => x[0] === f.weight); if (w && !(i.weight_grains! >= w[1] && i.weight_grains! < w[2])) return false; }
  if (type === 'primer' && f.size && i.caliber_or_size !== f.size) return false;
  return true;
}

export function sortCatalog(type: CatalogType, xs: CatalogItem[], sort?: string) {
  if (type === 'powder' && sort === 'burn') return [...xs].sort((a, b) => (a.burn_rank ?? 1e9) - (b.burn_rank ?? 1e9));
  if (type === 'bullet' && sort === 'weight') return [...xs].sort((a, b) => (a.weight_grains ?? 0) - (b.weight_grains ?? 0));
  return xs;
}

export function CatalogFilters({ type, items, f, setF }: { type: CatalogType; items: CatalogItem[]; f: CatFilter; setF: (f: CatFilter) => void }) {
  const sel = (key: keyof CatFilter, label: string, opts: string[], all = 'All') => (
    <label className="field"><span>{label}</span>
      <select value={f[key] || ''} onChange={(e) => setF({ ...f, [key]: e.target.value || undefined })}>
        <option value="">{all}</option>{opts.map((o) => <option key={o} value={o}>{o}</option>)}
      </select></label>);
  const makers = uniq(items.map((i) => i.manufacturer));
  return (
    <div className="grid2">
      {sel('maker', 'Maker', makers)}
      {type === 'bullet' && <>{sel('kind', 'Type', uniq(items.map((i) => i.bullet_type)))}{sel('weight', 'Weight', WEIGHTS.map((w) => w[0]))}
        <label className="field"><span>Sort</span><select value={f.sort || ''} onChange={(e) => setF({ ...f, sort: e.target.value || undefined })}><option value="">Maker</option><option value="weight">Weight (light first)</option></select></label></>}
      {type === 'powder' && <label className="field"><span>Sort</span><select value={f.sort || ''} onChange={(e) => setF({ ...f, sort: e.target.value || undefined })}><option value="">Maker</option><option value="burn">Burn rate (fastest first)</option></select></label>}
      {type === 'primer' && sel('size', 'Size', uniq(items.map((i) => i.caliber_or_size)))}
    </div>
  );
}
