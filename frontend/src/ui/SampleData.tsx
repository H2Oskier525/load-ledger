import { useEffect, useState } from 'react';
import { importSamples, removeSamples, hasSampleData, SAMPLE_SETS } from '../data/samples';

/** Import / remove published test results used as sample data. */
export function SampleDataButton({ showSources = false }: { showSources?: boolean }) {
  const [has, setHas] = useState(false);
  const [busy, setBusy] = useState('');
  const refresh = () => hasSampleData().then(setHas);
  useEffect(() => { refresh(); }, []);
  const run = async (fn: () => Promise<void>, label: string) => { setBusy(label); try { await fn(); } finally { setBusy(''); refresh(); } };
  const urls = [...new Map(SAMPLE_SETS.map((x) => [x.url, x.source])).entries()];
  return (
    <div className="stack">
      <div className="chips">
        <button className="btn small primary" disabled={!!busy} onClick={() => run(() => importSamples((m) => setBusy(`Importing ${m}…`)), 'Importing…')}>{has ? 'Re-import sample data' : 'Import sample data'}</button>
        {has && <button className="btn small" disabled={!!busy} onClick={() => run(removeSamples, 'Removing…')}>Remove sample data</button>}
      </div>
      {busy && <p className="muted small">{busy}</p>}
      <p className="muted small">{SAMPLE_SETS.length} published tests, {SAMPLE_SETS.reduce((a, x) => a + x.steps.length, 0)} strings. Everything is labeled "Sample" and can be removed in one tap. Where a source printed only the average and SD, shots are rebuilt to match those numbers.</p>
      {showSources && <details><summary className="small">Sources</summary><ul className="small">{urls.map(([u, src]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{src}</a></li>)}</ul></details>}
    </div>
  );
}
