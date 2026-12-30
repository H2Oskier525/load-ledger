import { DialogHost } from './ui/Dialog';
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { startSyncLoop, onSync, syncNow, type SyncState } from './lib/sync';
import { db } from './data/db';
import Login from './screens/Login';
import Home from './screens/Home';
import Rifles from './screens/Rifles';
import Components from './screens/Components';
import Loads from './screens/Loads';
import SessionScreen from './screens/Session';
import StringDetail from './screens/StringDetail';
import Analytics from './screens/Analytics';
import { ErrorBoundary } from './ui/ErrorBoundary';
import Admin from './screens/Admin';
import TargetMarker from './screens/TargetMarker';
import SettingsScreen from './screens/Settings';
import Library from './screens/Library';
import Shoot from './screens/Shoot';
import Brass from './screens/Brass';
import { SettingsProvider } from './lib/settings';

function SyncBadge() {
  const [s, setS] = useState<SyncState>({ status: 'idle', pending: 0 });
  useEffect(() => onSync(setS), []);
  const label = s.status === 'syncing' ? 'Syncing…' : s.status === 'offline' ? `Offline · ${s.pending} saved on phone` : s.status === 'error' ? 'Sync error — tap to retry' : s.pending ? `${s.pending} to sync` : 'Synced';
  return <button className={`sync ${s.status}`} title={s.error} onClick={() => syncNow()}>{label}</button>;
}

export default function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange(async (_e, s) => {
      // Different user on this phone? clear local cache so records never mix.
      const prev = (await db.meta.get('userId'))?.value;
      if (s && prev && prev !== s.user.id) { await Promise.all(db.tables.map((t) => t.clear())); }
      if (s) await db.meta.put({ key: 'userId', value: s.user.id });
      setSession(s);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { if (session) startSyncLoop(); }, [session?.user.id]);
  if (session === undefined) return null;
  if (!session) return <Login />;
  return (
    <SettingsProvider>
    <BrowserRouter>
      <header className="top"><NavLink to="/" className="brand">Load Ledger</NavLink><span><SyncBadge /><NavLink to="/settings" className="gear" aria-label="Settings">⚙</NavLink></span></header>
      <main>
        <Routes>
          <Route path="/" element={<ErrorBoundary label="Home"><Home /></ErrorBoundary>} />
          <Route path="/rifles" element={<ErrorBoundary label="Rifles"><Rifles /></ErrorBoundary>} />
          <Route path="/components" element={<ErrorBoundary label="Components"><Components /></ErrorBoundary>} />
          <Route path="/loads" element={<ErrorBoundary label="Loads"><Loads /></ErrorBoundary>} />
          <Route path="/sessions/:id" element={<ErrorBoundary label="Session"><SessionScreen /></ErrorBoundary>} />
          <Route path="/strings/:id" element={<ErrorBoundary label="String"><StringDetail /></ErrorBoundary>} />
          <Route path="/analytics" element={<ErrorBoundary label="Analyze"><Analytics /></ErrorBoundary>} />
          <Route path="/admin" element={<ErrorBoundary label="Admin"><Admin /></ErrorBoundary>} />
          <Route path="/strings/:id/target" element={<ErrorBoundary label="Target measure"><TargetMarker /></ErrorBoundary>} />
          <Route path="/settings" element={<ErrorBoundary label="Settings"><SettingsScreen /></ErrorBoundary>} />
          <Route path="/library" element={<ErrorBoundary label="Library"><Library /></ErrorBoundary>} />
          <Route path="/shoot" element={<ErrorBoundary label="Shoot"><Shoot /></ErrorBoundary>} />
          <Route path="/brass" element={<ErrorBoundary label="Brass"><Brass /></ErrorBoundary>} />
        </Routes>
      </main>
      <nav className="tabs">
        <NavLink to="/" end>Home</NavLink><NavLink to="/loads" className={({ isActive }) => (isActive || /^\/(components|brass|rifles)/.test(location.pathname) ? 'active' : '')}>Build</NavLink><NavLink to="/shoot" className={({ isActive }) => (isActive || /^\/(sessions|strings)/.test(location.pathname) ? 'active' : '')}>Shoot</NavLink><NavLink to="/analytics">Analyze</NavLink><NavLink to="/library">Library</NavLink>
      </nav>
      <DialogHost />
    </BrowserRouter>
    </SettingsProvider>
  );
}
