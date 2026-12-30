import { sortBy } from '../lib/sort';
import { ask, askText } from '../ui/Dialog';
import { BuildNav } from './Build';
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, alive, save, remove, type Component } from '../data/db';
import { RecordForm, type Field } from '../lib/form';
import { LibrarySearch, addFromCatalog, componentLabel } from '../ui/ComponentPicker';
import { useSettings } from '../lib/settings';
import type { CatalogType } from '../catalog/catalog';
import { useListSearch, isSample, SOURCE, opts } from '../ui/ListSearch';
import { RowMenu } from '../ui/RowMenu';

const TYPES: { t: CatalogType; label: string }[] = [{ t: 'bullet', label: 'Bullets' }, { t: 'powder', label: 'Powders' }, { t: 'primer', label: 'Primers' }, { t: 'case', label: 'Brass' }];
const fieldsFor = (t: CatalogType): Field[] => [
  { name: 'manufacturer', label: 'Manufacturer', placeholder: t === 'bullet' ? 'Hornady' : t === 'powder' ? 'Hodgdon' : t === 'primer' ? 'CCI' : 'Lapua' },
  { name: 'product_name', label: t === 'bullet' ? 'Bullet (line and weight)' : t === 'powder' ? 'Powder name' : t === 'primer' ? 'Primer model' : 'Case / headstamp', required: true, placeholder: t === 'bullet' ? 'ELD Match 140 gr' : t === 'powder' ? 'H4350' : t === 'primer' ? 'BR-2' : '6.5 Creedmoor brass' },
  ...(t === 'bullet' ? [{ name: 'weight_grains', label: 'Weight (gr)', type: 'number' as const }, { name: 'bullet_diameter_inches', label: 'Diameter (in)', type: 'number' as const, placeholder: '.264' }, { name: 'bullet_type', label: 'Type', placeholder: 'Match / Hunting' }] : []),
  ...(t === 'primer' || t === 'case' ? [{ name: 'caliber_or_size', label: t === 'primer' ? 'Size' : 'Cartridge', placeholder: t === 'primer' ? 'Small Rifle' : '6.5 Creedmoor' }] : []),
  { name: 'notes', label: 'Notes', type: 'textarea' },
];

export default function Components() {
  const { s } = useSettings();
  const [tab, setTab] = useState<CatalogType>('bullet');
  const comps = alive(useLiveQuery(() => db.components.toArray()));
  const lots = alive(useLiveQuery(() => db.component_lots.toArray()));
  const [edit, setEdit] = useState<Partial<Component> | null>(null);
  const [adding, setAdding] = useState(false);
  const [linking, setLinking] = useState<Component | null>(null);
  const [msg, setMsg] = useState('');
  const [selectMode, setSelectMode] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const search = useListSearch('Search my components or lots…', [
    { key: 'mfr', label: 'Manufacturer', options: opts(comps.filter((c) => c.type === tab).map((c) => c.manufacturer)) },
    { key: 'link', label: 'Library', options: [{ value: 'linked', label: 'Linked' }, { value: 'quick', label: 'Not linked' }] },
    SOURCE,
  ]);

  const toggle = (id: string) => setSel((prev) => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const cancelSelect = () => { setSelectMode(false); setSel(new Set()); };
  const bulkDelete = async () => {
    if (!sel.size) return;
    if (s.confirmDeletes && !(await ask(`Delete ${sel.size} component${sel.size === 1 ? '' : 's'} and their lots?`))) return;
    for (const id of sel) {
      for (const lot of await db.component_lots.where('component_id').equals(id).primaryKeys()) await remove('component_lots', String(lot));
      await remove('components', id);
    }
    cancelSelect();
  };

  if (edit) return (
    <div><h2>{edit.id ? 'Edit' : 'New'} {tab}</h2>
      <RecordForm<Component> fields={fieldsFor(edit.type || tab)} initial={edit} onSubmit={async (v) => { await save('components', { ...edit, ...v, type: edit.type || tab }); setEdit(null); }} />
      <button className="btn" onClick={() => setEdit(null)}>Cancel</button></div>
  );
  if (linking) return (
    <div className="stack"><h2>Link to library</h2><p className="muted">Quick-added: <b>{componentLabel(linking)}</b>. Pick the matching library item; your loads and lots stay attached.</p>
      <LibrarySearch type={linking.type} onPick={async (i) => { const { key, ...rest } = i; await save('components', { ...linking, ...rest, catalog_key: key, is_quick_add: false }); setLinking(null); }} />
      <button className="btn" onClick={() => setLinking(null)}>Cancel</button></div>
  );

  const all = sortBy(comps.filter((c) => c.type === tab), componentLabel);
  const list = all.filter((c) => search.match([componentLabel(c), c.caliber_or_size, c.weight_grains, c.bullet_type, c.notes, ...lots.filter((l) => l.component_id === c.id).map((l) => l.lot_number)], { mfr: c.manufacturer, link: c.is_quick_add ? 'quick' : 'linked', source: isSample(c.notes) ? 'sample' : 'mine' }));
  return (
    <div className="stack">
      <BuildNav />
      <h2>Components</h2>
      <div className="seg">{TYPES.map(({ t, label }) => <button key={t} className={tab === t ? 'on' : ''} onClick={() => { setTab(t); setAdding(false); }}>{label}</button>)}</div>
      {adding ? (
        <div className="card stack">
          <LibrarySearch type={tab} onPick={async (i) => { await addFromCatalog(i); setMsg(`Added ${i.manufacturer} ${i.product_name}`); }} onQuickAdd={async (text) => { await save('components', { type: tab, product_name: text, is_quick_add: true }); setMsg(`Quick-added “${text}”`); }} />
          {msg && <p className="muted small">{msg}</p>}
          <div className="chips"><button className="btn small" onClick={() => setEdit({ type: tab })}>Enter details manually</button><button className="btn small" onClick={() => { setAdding(false); setMsg(''); }}>Done</button></div>
        </div>
      ) : <button className="btn primary" onClick={() => setAdding(true)}>Add {TYPES.find((x) => x.t === tab)!.label.toLowerCase()}</button>}
      {all.length > 0 && !adding && search.box}
      {selectMode && <div className="card cardrow selectbar"><b>{sel.size} selected</b><span className="chips"><button className="btn small danger" disabled={!sel.size} onClick={bulkDelete}>Delete</button><button className="btn small" onClick={cancelSelect}>Cancel</button></span></div>}
      {!all.length && !adding && <p className="muted">None yet. Add from the library or quick add by name.</p>}
      {!adding && search.none(list.length, all.length)}
      {list.map((c) => (
        <div key={c.id} className={`card cardrow${selectMode ? ' pick' : ''}`}
          role={selectMode ? 'checkbox' : undefined} aria-checked={selectMode ? sel.has(c.id) : undefined} tabIndex={selectMode ? 0 : undefined}
          onClick={selectMode ? () => toggle(c.id) : undefined}
          onKeyDown={selectMode ? (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(c.id); } } : undefined}>
          {selectMode && <span className={`pickbox${sel.has(c.id) ? ' on' : ''}`} aria-hidden="true">{sel.has(c.id) ? '✓' : ''}</span>}
          <div className="grow">
            <div className="row"><b>{componentLabel(c)}</b>{c.is_quick_add && <span className="pill warn">Not linked</span>}</div>
            <div className="muted small">{[c.caliber_or_size, c.weight_grains && `${c.weight_grains} gr`, c.bullet_type].filter(Boolean).join(' · ') || 'No details'}</div>
            <div className="chips">
              {lots.filter((l) => l.component_id === c.id).map((l) => <span key={l.id} className="pill">Lot {l.lot_number}</span>)}
              {!selectMode && <button className="pill add" onClick={async () => { const n = await askText('Lot number'); if (n) await save('component_lots', { component_id: c.id, lot_number: n }); }}>+ lot</button>}
            </div>
          </div>
          {!selectMode && <RowMenu label={`Actions for ${componentLabel(c)}`} items={[
            { label: 'Edit', onSelect: () => setEdit(c) },
            ...(c.is_quick_add ? [{ label: 'Link to library', onSelect: () => setLinking(c) }] : []),
            { label: 'Select multiple', onSelect: () => { setSelectMode(true); setSel(new Set([c.id])); } },
            { label: 'Delete', danger: true, onSelect: async () => { if (!s.confirmDeletes || await ask('Delete this component?')) await remove('components', c.id); } },
          ]} />}
        </div>
      ))}
    </div>
  );
}
