import { sortBy } from '../lib/sort';
import { ask } from '../ui/Dialog';
import { BuildNav } from './Build';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FACTORY_LINES, FACTORY_BRANDS, factoryName, factorySkuName, skuById } from '../catalog/factory';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, alive, save, remove, type LoadRecipe } from '../data/db';
import { ComponentField, CartridgeInput, componentLabel } from '../ui/ComponentPicker';
import { canonicalCartridge, cartridgeDiameter } from '../catalog/catalog';
import { useSettings, useDetail } from '../lib/settings';
import { ViewSwitch } from '../ui/ViewSwitch';
import { FactoryPicker } from '../ui/FactoryPicker';
import { useListSearch, isSample, SOURCE, opts } from '../ui/ListSearch';
import { RowMenu } from '../ui/RowMenu';

const NUMS: [keyof LoadRecipe, string, 'essential' | 'expanded' | 'full'][] = [
  ['powder_charge_grains', 'Powder charge (gr)', 'essential'], ['cartridge_overall_length_inches', 'COAL (in)', 'essential'], ['base_to_ogive_inches', 'Base to ogive / CBTO (in)', 'expanded'],
  ['bullet_jump_inches', 'Jump to lands (in)', 'expanded'], ['case_firing_count', 'Times fired (case)', 'expanded'], ['neck_tension_inches', 'Neck tension (in)', 'full'], ['trim_length_inches', 'Trim length (in)', 'full'],
];
const USES = ['Development', 'Target', 'Competition', 'Hunting', 'Plinking'];

function Ladder({ base }: { base: Partial<LoadRecipe> }) {
  const [p, setP] = useState({ start: '', step: '', count: '' });
  const [done, setDone] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = base.name && base.cartridge && Number(p.start) > 0 && Number(p.step) > 0 && Number(p.count) >= 2 && Number(p.count) <= 15;
  return (
    <details className="card"><summary>Build a test ladder (one load per charge step)</summary>
      <p className="muted small">Enter only charges within your published load data. The app just records the steps you choose.</p>
      <div className="grid2">
        <label className="field"><span>Start charge (gr)</span><input type="number" step="any" value={p.start} onChange={(e) => setP({ ...p, start: e.target.value })} /></label>
        <label className="field"><span>Step (gr)</span><input type="number" step="any" value={p.step} onChange={(e) => setP({ ...p, step: e.target.value })} /></label>
        <label className="field"><span>Number of steps</span><input type="number" value={p.count} onChange={(e) => setP({ ...p, count: e.target.value })} /></label>
      </div>
      <button type="button" className="btn small" disabled={!ok || busy} onClick={async () => {
        if (busy) return; setBusy(true); // one tap = one ladder (double taps were creating duplicates)
        const n = Number(p.count);
        for (let i = 0; i < n; i++) { const c = Math.round((Number(p.start) + i * Number(p.step)) * 100) / 100; await save('load_recipes', { ...base, cartridge: canonicalCartridge(base.cartridge), name: `${base.name} ${String.fromCharCode(65 + i)} · ${c} gr`, powder_charge_grains: c }); }
        setDone(`Created ${n} loads.`); setP({ start: '', step: '', count: '' }); setBusy(false);
      }}>Create ladder loads</button>{done && <span className="muted small"> {done}</span>}
    </details>
  );
}

/** Boxed ammo: recorded as a load so strings, groups and velocity work the same as handloads. */
function FactoryForm({ initial, onDone }: { initial: Partial<LoadRecipe>; onDone: () => void }) {
  const [v, setV] = useState<Partial<LoadRecipe>>({ ...initial, is_factory: true });
  const set = (p: Partial<LoadRecipe>) => setV((x) => ({ ...x, ...p }));
  const lines = (v.ammo_brand && FACTORY_LINES[v.ammo_brand]) || [];
  const dia = cartridgeDiameter(v.cartridge);
  const bullet = useLiveQuery(() => (v.bullet_id ? db.components.get(v.bullet_id) : undefined), [v.bullet_id]);
  const bl = bullet ? componentLabel(bullet) : undefined, br = v.ammo_brand?.trim() || '';
  const bulletName = bl && br && bl.toLowerCase().startsWith(br.toLowerCase() + ' ') ? bl.slice(br.length + 1) : bl;
  const num = (k: 'box_velocity_fps' | 'box_barrel_inches', label: string, ph: string) => <label className="field"><span>{label}</span><input type="number" inputMode="decimal" step="any" placeholder={ph} value={v[k] ?? ''} onChange={(e) => set({ [k]: e.target.value === '' ? undefined : Number(e.target.value) })} /></label>;
  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); await save('load_recipes', { ...v, is_factory: true, cartridge: canonicalCartridge(v.cartridge), name: v.name?.trim() || factoryName(v, bulletName) }); onDone(); }}>
      <h2>{v.id ? 'Edit factory ammo' : 'Add factory ammo'}</h2>
      <p className="muted small">Boxed ammunition you bought. Shoot strings with it like any load to check its velocity and groups in your rifle.</p>
      <FactoryPicker onPick={(sku) => set({ ammo_brand: sku.brand, ammo_product: sku.line, cartridge: canonicalCartridge(sku.cartridge), box_velocity_fps: sku.velocity_fps, name: factorySkuName(sku) })} />
      <label className="field"><span>Brand *</span><input required list="ammo-brands" value={v.ammo_brand || ''} placeholder="e.g. Hornady" onChange={(e) => set({ ammo_brand: e.target.value })} /></label>
      <datalist id="ammo-brands">{FACTORY_BRANDS.map((b) => <option key={b} value={b} />)}</datalist>
      <label className="field"><span>Product line *</span><input required list="ammo-lines" value={v.ammo_product || ''} placeholder={lines[0] ? `e.g. ${lines[0]}` : 'e.g. Precision Hunter'} onChange={(e) => set({ ammo_product: e.target.value })} /></label>
      <datalist id="ammo-lines">{lines.map((l) => <option key={l} value={l} />)}</datalist>
      {lines.length > 0 && !v.ammo_product && <div className="chips">{lines.slice(0, 8).map((l) => <button type="button" key={l} className="pill" onClick={() => set({ ammo_product: l })}>{l}</button>)}</div>}
      <label className="field"><span>Cartridge *</span><CartridgeInput required value={v.cartridge} onChange={(c) => set({ cartridge: c })} /></label>
      <ComponentField showLot={false} type="bullet" diameter={dia} value={v.bullet_id} onChange={(c) => set({ bullet_id: c })} />
      <ComponentField showLot={false} type="case" cartridge={canonicalCartridge(v.cartridge)} value={v.case_id} onChange={(c) => set({ case_id: c })} />
      <p className="muted small">Bullet and brass use the same lists as your handloads, so you can compare this box against loads with the same bullet and reuse the fired brass.</p>
      <div className="grid2">
        {num('box_velocity_fps', 'Box velocity (fps)', 'e.g. 2850')}
        {num('box_barrel_inches', 'Box test barrel (in)', 'e.g. 24')}
      </div>
      <label className="field"><span>Lot number</span><input value={v.ammo_lot || ''} placeholder="Printed inside the box flap" onChange={(e) => set({ ammo_lot: e.target.value })} /></label>
      <label className="field"><span>Name</span><input value={v.name || ''} placeholder={factoryName(v, bulletName) || 'Filled in from brand, line and bullet'} onChange={(e) => set({ name: e.target.value })} /></label>
      <label className="field"><span>Intended use</span><select value={v.intended_use || ''} onChange={(e) => set({ intended_use: e.target.value || undefined })}><option value="">—</option>{USES.map((u) => <option key={u}>{u}</option>)}</select></label>
      <label className="field"><span>Notes</span><textarea rows={3} value={v.notes || ''} onChange={(e) => set({ notes: e.target.value })} /></label>
      <button className="btn primary">Save factory ammo</button>
      <button type="button" className="btn" onClick={onDone}>Cancel</button>
    </form>
  );
}

function LoadForm({ initial, onDone }: { initial: Partial<LoadRecipe>; onDone: () => void }) {
  const [v, setV] = useState<Partial<LoadRecipe>>(initial);
  const set = (p: Partial<LoadRecipe>) => setV((x) => ({ ...x, ...p }));
  const dia = cartridgeDiameter(v.cartridge);
  const { show } = useDetail('build');
  const lots = show('lots');
  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); await save('load_recipes', { ...v, cartridge: canonicalCartridge(v.cartridge) }); onDone(); }}>
      <div className="row"><h2>{v.id ? 'Edit load' : 'New load'}</h2></div><ViewSwitch screen="build" />
      <p className="notice small">Recordkeeping only. Always follow published component-manufacturer load data.</p>
      <label className="field"><span>Load name *</span><input required value={v.name || ''} placeholder="e.g. H4350 ladder step 3" onChange={(e) => set({ name: e.target.value })} /></label>
      <label className="field"><span>Cartridge * (matches rifles with this cartridge)</span><CartridgeInput required value={v.cartridge} onChange={(c) => set({ cartridge: c })} /></label>
      {show('bullet') && <ComponentField showLot={lots} type="bullet" diameter={dia} value={v.bullet_id} lotValue={v.bullet_lot_id} onChange={(c, l) => set({ bullet_id: c, bullet_lot_id: l })} />}
      {show('powder') && <ComponentField showLot={lots} type="powder" value={v.powder_id} lotValue={v.powder_lot_id} onChange={(c, l) => set({ powder_id: c, powder_lot_id: l })} />}
      {show('primer') && <ComponentField showLot={lots} type="primer" value={v.primer_id} lotValue={v.primer_lot_id} onChange={(c, l) => set({ primer_id: c, primer_lot_id: l })} />}
      {show('case') && <ComponentField showLot={lots} type="case" cartridge={canonicalCartridge(v.cartridge)} value={v.case_id} lotValue={v.case_lot_id} onChange={(c, l) => set({ case_id: c, case_lot_id: l })} />}
      <div className="grid2">
        {NUMS.filter(([k]) => show(k as string)).map(([k, label]) => <label key={k} className="field"><span>{label}</span><input type="number" inputMode="decimal" step="any" value={(v[k] as number | undefined) ?? ''} onChange={(e) => set({ [k]: e.target.value === '' ? undefined : Number(e.target.value) } as any)} /></label>)}
      </div>
      {show('intended_use') && <label className="field"><span>Intended use</span><select value={v.intended_use || ''} onChange={(e) => set({ intended_use: e.target.value || undefined })}><option value="">—</option>{USES.map((u) => <option key={u}>{u}</option>)}</select></label>}
      {show('ladder') && !v.id && <Ladder base={v} />}
      <label className="field"><span>Prep notes</span><textarea rows={3} value={v.notes || ''} onChange={(e) => set({ notes: e.target.value })} /></label>
      <button className="btn primary">Save load</button>
      <button type="button" className="btn" onClick={onDone}>Cancel</button>
    </form>
  );
}

export default function Loads() {
  const { s } = useSettings();
  const rows = sortBy(alive(useLiveQuery(() => db.load_recipes.toArray())), (r) => r.name);
  const comps = alive(useLiveQuery(() => db.components.toArray()));
  const [edit, setEdit] = useState<Partial<LoadRecipe> | null>(null);
  const [selectMode, setSelectMode] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    const sku = skuById(params.get('sku'));
    if (sku) {
      setEdit({ is_factory: true, ammo_brand: sku.brand, ammo_product: sku.line, cartridge: canonicalCartridge(sku.cartridge), box_velocity_fps: sku.velocity_fps, name: factorySkuName(sku) });
      setParams({}, { replace: true });
      return;
    }
    const f = params.get('factory');
    if (f !== null) { const [ammo_brand, ammo_product] = f.split('|'); setEdit({ is_factory: true, ammo_brand: ammo_brand || undefined, ammo_product: ammo_product || undefined }); setParams({}, { replace: true }); }
  }, [params]);
  const c0 = (id?: string) => componentLabel(comps.find((x) => x.id === id));
  const toggle = (id: string) => setSel((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const cancelSelect = () => { setSelectMode(false); setSel(new Set()); };
  const bulkDelete = async () => {
    if (!sel.size) return;
    if (s.confirmDeletes && !(await ask(`Delete ${sel.size} load${sel.size === 1 ? '' : 's'}?`))) return;
    for (const id of sel) await remove('load_recipes', id);
    cancelSelect();
  };
  const search = useListSearch('Search loads…', [
    { key: 'kind', label: 'Type', options: [{ value: 'hand', label: 'Handloads' }, { value: 'factory', label: 'Factory ammo' }].filter((o) => rows.some((r) => (r.is_factory ? 'factory' : 'hand') === o.value)) },
    { key: 'cart', label: 'Cartridge', options: opts(rows.map((r) => canonicalCartridge(r.cartridge))) },
    { key: 'powder', label: 'Powder', options: opts(rows.map((r) => c0(r.powder_id))) },
    { key: 'bullet', label: 'Bullet', options: opts(rows.map((r) => c0(r.bullet_id))) },
    SOURCE,
  ]);
  if (edit) return edit.is_factory ? <FactoryForm initial={edit} onDone={() => setEdit(null)} /> : <LoadForm initial={edit} onDone={() => setEdit(null)} />;
  const shown = rows.filter((r) => search.match([r.name, r.cartridge, c0(r.bullet_id), c0(r.powder_id), c0(r.primer_id), c0(r.case_id), r.powder_charge_grains, r.intended_use, r.notes, r.ammo_brand, r.ammo_product, r.ammo_lot], { kind: r.is_factory ? 'factory' : 'hand', cart: canonicalCartridge(r.cartridge), powder: c0(r.powder_id), bullet: c0(r.bullet_id), source: isSample(r.notes) ? 'sample' : 'mine' }));
  const byCart = shown.reduce<Record<string, LoadRecipe[]>>((a, r) => { const k = canonicalCartridge(r.cartridge) || 'No cartridge set'; (a[k] ||= []).push(r); return a; }, {});
  const c = (id?: string) => componentLabel(comps.find((x) => x.id === id));
  return (
    <div className="stack">
      <BuildNav />
      <div className="row"><h2>Loads</h2><span className="chips"><button className="btn small" onClick={() => setEdit({ is_factory: true })}>Factory ammo</button><button className="btn primary" onClick={() => setEdit({})}>New load</button></span></div>
      {rows.length > 0 && search.box}
      {selectMode && <div className="card cardrow selectbar"><b>{sel.size} selected</b><span className="chips"><button className="btn small danger" disabled={!sel.size} onClick={bulkDelete}>Delete</button><button className="btn small" onClick={cancelSelect}>Cancel</button></span></div>}
      {!rows.length && <p className="muted">No loads yet.</p>}
      {search.none(shown.length, rows.length)}
      {Object.entries(byCart).sort(([a], [b]) => (a === 'No cartridge set' ? 1 : b === 'No cartridge set' ? -1 : a.localeCompare(b, undefined, { sensitivity: 'base' }))).map(([cart, list]) => (
        <section key={cart}><h3>{cart}</h3>
          {list.map((r) => (
            <div key={r.id} className={`card cardrow${selectMode ? ' pick' : ''}`}
              role={selectMode ? 'checkbox' : undefined} aria-checked={selectMode ? sel.has(r.id) : undefined} tabIndex={selectMode ? 0 : undefined}
              onClick={selectMode ? () => toggle(r.id) : undefined}
              onKeyDown={selectMode ? (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(r.id); } } : undefined}>
              {selectMode && <span className={`pickbox${sel.has(r.id) ? ' on' : ''}`} aria-hidden="true">{sel.has(r.id) ? '✓' : ''}</span>}
              <div className="grow">
                <div className="row"><b>{r.name}</b>{r.is_factory && <span className="pill">Factory</span>}</div>
                {r.is_factory ? <div className="muted small">{[c(r.bullet_id), c(r.case_id), r.box_velocity_fps && `box ${r.box_velocity_fps} fps${r.box_barrel_inches ? ` (${r.box_barrel_inches}" barrel)` : ''}`, r.ammo_lot && `lot ${r.ammo_lot}`].filter(Boolean).join(' · ') || 'Factory ammo'}</div> :
                <div className="muted small">{[c(r.bullet_id), c(r.powder_id), r.powder_charge_grains && `${r.powder_charge_grains} gr`, r.cartridge_overall_length_inches && `COAL ${r.cartridge_overall_length_inches}`].filter(Boolean).join(' · ')}</div>}
              </div>
              {!selectMode && <RowMenu label={`Actions for ${r.name}`} items={[
                { label: 'Edit', onSelect: () => setEdit(r) },
                { label: 'Duplicate', onSelect: () => { const { id: _i, created_at: _c, updated_at: _u, _dirty, ...rest } = r; setEdit({ ...rest, name: `${r.name} (copy)` }); } },
                { label: 'Select multiple', onSelect: () => { setSelectMode(true); setSel(new Set([r.id])); } },
                { label: 'Delete', danger: true, onSelect: async () => { if (!s.confirmDeletes || await ask('Delete this load?')) await remove('load_recipes', r.id); } },
              ]} />}
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}
