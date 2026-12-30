import { ask, askText } from '../ui/Dialog';
import { useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, alive, save, remove, type FiringString, type EnvSnapshot } from '../data/db';
import { RecordForm } from '../lib/form';
import { useLoadOptions } from '../lib/lookups';
import { velocityStats, vel, velSd, velLabel, group, fmt } from '../lib/stats';
import { useSettings, useWakeLock, useDetail } from '../lib/settings';
import { ViewSwitch } from '../ui/ViewSwitch';
import { parseChronoCsv, DEVICE_LABELS, type ChronoDevice } from '../lib/chrono';

import { BoxCompare } from '../ui/BoxCompare';
import { PhotoViewer } from '../ui/PhotoViewer';

export default function StringDetail() {
  const { id } = useParams();
  const f = useLiveQuery(() => db.firing_strings.get(id!), [id]);
  const shots = alive(useLiveQuery(() => db.shots.where('firing_string_id').equals(id!).sortBy('shot_number'), [id]));
  const env = alive(useLiveQuery(() => db.environmental_snapshots.where('firing_string_id').equals(id!).toArray(), [id]));
  const sess = useLiveQuery(async () => (f ? await db.range_sessions.get(f.range_session_id) : undefined), [f?.range_session_id]);
  const { cartridge, options: loads } = useLoadOptions(sess?.rifle_id);
  const load = useLiveQuery(() => (f?.load_recipe_id ? db.load_recipes.get(f.load_recipe_id) : undefined), [f?.load_recipe_id]);
  const { s: st8 } = useSettings();
  useWakeLock(st8.keepScreenAwake);
  const { show } = useDetail('shoot');
  const [velIn, setVel] = useState('');
  const [msg, setMsg] = useState('');
  const [device, setDevice] = useState<ChronoDevice | ''>('');
  const velRef = useRef<HTMLInputElement>(null);
  const photo = useLiveQuery(() => (f ? db.photos.get(f.id) : undefined), [f?.id]);
  const [showPhoto, setShowPhoto] = useState(false);
  if (!f) return <p>Loading…</p>;
  const st = velocityStats(shots.filter((s) => !s.is_excluded && s.muzzle_velocity_fps).map((s) => s.muzzle_velocity_fps!));
  const nextNo = (shots.at(-1)?.shot_number || 0) + 1;

  const addShot = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = Number(velIn);
    if (!raw) return;
    const v = st8.velocityUnit === 'mps' ? Math.round((raw / 0.3048) * 10) / 10 : raw;
    await save('shots', { firing_string_id: f.id, shot_number: nextNo, muzzle_velocity_fps: v, is_excluded: false, source: 'manual' });
    setVel(''); velRef.current?.focus();
  };
  const importCsv = async (file: File) => {
    try {
      const r = parseChronoCsv(await file.text(), device || undefined);
      if (shots.length && !(await ask(`Add ${r.shots.length} shots to the ${shots.length} already here?`, 'Add shots'))) return;
      let n = nextNo;
      for (const s of r.shots) await save('shots', { firing_string_id: f.id, shot_number: n++, muzzle_velocity_fps: s.muzzle_velocity_fps, is_excluded: false, source: `${r.device}_csv` as any });
      setMsg(`Imported ${r.shots.length} shots from ${DEVICE_LABELS[r.device]}${r.series ? ` series ${r.series}` : ''}${r.units === 'mps' ? ' (converted from m/s)' : ''}.`);
    } catch (e) { setMsg((e as Error).message); }
  };

  return (
    <div className="stack">
      <Link to={`/sessions/${f.range_session_id}`} className="link">← Session</Link>
      <h2>{f.label}</h2>
      <ViewSwitch screen="shoot" />
      <div className="stats big"><span>n {st.n}{st8.defaultShotsPerString ? `/${st8.defaultShotsPerString}` : ''}</span><span>Avg {vel(st.avg, st8)}</span><span>SD {velSd(st.sd, st8)}</span><span>ES {vel(st.es, st8)}</span><span className="muted">{velLabel(st8)}</span></div>

      <form className="shot-entry" onSubmit={addShot}>
        <input ref={velRef} type="number" inputMode="decimal" step="any" placeholder={`Shot ${nextNo} velocity (${velLabel(st8)})`} value={velIn} onChange={(e) => setVel(e.target.value)} />
        <button className="btn primary big">Add shot</button>
      </form>

      <div className="shots">
        {shots.map((s) => (
          <div key={s.id} className={`shot ${s.is_excluded ? 'excluded' : ''}`}>
            <span>#{s.shot_number}</span><button type="button" className="shotvel" aria-label={`Edit shot ${s.shot_number} velocity`} onClick={async () => {
              const cur = Number(s.muzzle_velocity_fps ?? NaN);
              const shown = Number.isFinite(cur) ? String(st8.velocityUnit === 'mps' ? Math.round(cur * 0.3048 * 10) / 10 : cur) : '';
              const raw = await askText(`Shot ${s.shot_number} velocity (${velLabel(st8)})`, shown);
              if (raw === null) return;
              const n = Number(raw);
              if (!Number.isFinite(n) || n <= 0) return;
              await save('shots', { ...s, muzzle_velocity_fps: st8.velocityUnit === 'mps' ? Math.round((n / 0.3048) * 10) / 10 : n });
            }}><b>{vel(s.muzzle_velocity_fps, st8, st8.velocityUnit === 'mps' ? 1 : 0)}</b></button>
            <button className="btn small" onClick={async () => { if (s.is_excluded) return save('shots', { ...s, is_excluded: false, exclusion_reason: undefined }); const r = show('exclusion_reason') ? await askText('Reason (chrono error, called flyer, fouler…)', 'Called flyer') : undefined; if (r === null) return; save('shots', { ...s, is_excluded: true, exclusion_reason: r || undefined }); }}>{s.is_excluded ? 'Include' : 'Exclude'}</button>
            {show('shot_notes') && <button className="btn small" onClick={async () => { const n = await askText('Shot note (primer look, extraction, ejector mark…)', s.notes || ''); if (n !== null) save('shots', { ...s, notes: n || undefined }); }}>{s.notes ? 'Note ✓' : 'Note'}</button>}
            {(show('shot_notes') || show('exclusion_reason')) && (s.exclusion_reason || s.notes) && <small className="muted shotnote">{[s.exclusion_reason, s.notes].filter(Boolean).join(' · ')}</small>}
            <button className="btn small" onClick={() => remove('shots', s.id)}>✕</button>
          </div>
        ))}
      </div>

      {show('chrono_import') && <><div className="grid2"><select value={device} onChange={(e) => setDevice(e.target.value as ChronoDevice | '')}><option value="">Auto-detect chronograph</option>{Object.entries(DEVICE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      <label className="btn">Import chronograph CSV<input hidden type="file" accept=".csv,text/csv" onChange={(e) => e.target.files?.[0] && importCsv(e.target.files[0])} /></label></div>
      {msg && <p className="notice">{msg}</p>}</>}

      <h3>Load & target</h3>
      <RecordForm<FiringString> key={f.id + f.updated_at} initial={f} submitLabel="Save string" onSubmit={(v) => save('firing_strings', { ...f, ...v })} fields={[
        { name: 'label', label: 'Label' },
        { name: 'load_recipe_id', label: cartridge ? `Load (${cartridge})` : 'Load (pick a rifle on the session to filter)', type: 'select', options: loads },
        { name: 'target_distance_yards', label: 'Distance (yd)', type: 'number' },
        { name: 'group_size_inches', label: 'Group size, center-to-center (in)', type: 'number' },
        { name: 'notes', label: 'Notes', type: 'textarea' },
      ]} />
      {load?.is_factory && <BoxCompare load={load} avg={st.avg} />}
      <p className="muted">Group: {group(f.group_size_inches, f.target_distance_yards, st8)}{f.target_analysis && ` · measured from photo · height ${fmt(f.vertical_spread_inches, 2)}" × width ${fmt(f.horizontal_spread_inches, 2)}"`}</p>
      {show('target_photo') && <Link className="btn primary" to={`/strings/${f.id}/target`}>{f.target_analysis ? `Edit target measurement (${f.target_analysis.holes.length} holes)` : "Measure group from target photo"}</Link>}
      {photo && <button type="button" className="btn" onClick={() => setShowPhoto(true)}>View target photo</button>}
      {showPhoto && photo && <PhotoViewer blob={photo.blob} onClose={() => setShowPhoto(false)} />}

      {show('conditions') && <>
      <h3>Conditions</h3>
      {env.map((w) => <div key={w.id} className="card muted">{new Date(w.captured_at).toLocaleTimeString()} · {w.temperature_f ?? '—'}°F · {w.relative_humidity_percent ?? '—'}% RH · {w.station_pressure_inhg ?? '—'} inHg · DA {w.density_altitude_ft ?? '—'} · wind {w.wind_speed_mph ?? '—'} mph @ {w.wind_direction_degrees ?? '—'}° <button className="btn small" onClick={() => remove('environmental_snapshots', w.id)}>✕</button></div>)}
      <RecordForm<EnvSnapshot> key={`env-${env.length}`} submitLabel="Record conditions" onSubmit={(v) => save('environmental_snapshots', { ...v, firing_string_id: f.id, captured_at: new Date().toISOString(), source: 'manual' }).then(() => undefined)} fields={[
        { name: 'temperature_f', label: 'Temp (°F)', type: 'number' as const },
        { name: 'relative_humidity_percent', label: 'Humidity (%)', type: 'number' as const },
        { name: 'wind_speed_mph', label: 'Wind (mph)', type: 'number' as const },
        { name: 'station_pressure_inhg', label: 'Station pressure (inHg)', type: 'number' as const },
        { name: 'density_altitude_ft', label: 'Density altitude (ft)', type: 'number' as const },
        { name: 'wind_direction_degrees', label: 'Wind direction (°)', type: 'number' as const },
        { name: 'notes', label: 'Conditions notes', type: 'textarea' as const },
      ].filter((x) => show(x.name === 'notes' ? 'env_notes' : x.name))} /></>}
    </div>
  );
}
