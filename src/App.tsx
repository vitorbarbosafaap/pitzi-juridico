import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Header } from './components/Header';
import { TopTabs } from './components/TopTabs';
import { DataStoreProvider, useDataStore } from './store/DataStore';
import type { ImportOutcome } from './store/DataStore';
import { DashboardPage } from './pages/DashboardPage';
import { CasosPage } from './pages/CasosPage';
import { SubsidiosPage } from './pages/SubsidiosPage';
import { ContratosPage } from './pages/ContratosPage';

function AppShell() {
  const { updatedAt, importFile } = useDataStore();
  const [importMessage, setImportMessage] = useState<ImportOutcome | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportClick = () => fileInputRef.current?.click();

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportMessage(null);
    const outcome = await importFile(file);
    setImportMessage(outcome);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-page)' }}>
      <Header updatedAt={updatedAt} onImportClick={handleImportClick} />
      <input ref={fileInputRef} type="file" accept=".xlsx,.xls,.csv" style={{ display: 'none' }} onChange={handleFileSelected} />
      <TopTabs />

      {importMessage && (
        <div style={{ padding: '16px 32px 0', maxWidth: 1440, margin: '0 auto' }}>
          <div
            style={{
              padding: '12px 16px', borderRadius: 8, fontSize: 13, display: 'flex', alignItems: 'flex-start', gap: 10,
              background: importMessage.kind === 'error' ? '#FEF2F2' : importMessage.kind === 'warning' ? '#FFFBEB' : '#ECFDF5',
              color: importMessage.kind === 'error' ? '#B1181B' : importMessage.kind === 'warning' ? '#92400E' : '#065F46',
              border: `1px solid ${importMessage.kind === 'error' ? '#FECACA' : importMessage.kind === 'warning' ? '#FDE68A' : '#A7F3D0'}`,
            }}
          >
            <i className={`fa-solid ${importMessage.kind === 'error' ? 'fa-circle-exclamation' : importMessage.kind === 'warning' ? 'fa-triangle-exclamation' : 'fa-circle-check'}`} style={{ marginTop: 1 }} />
            <span style={{ flex: 1 }}>{importMessage.text}</span>
            <button onClick={() => setImportMessage(null)} style={{ border: 0, background: 'transparent', cursor: 'pointer', color: 'inherit', fontSize: 13 }}>
              <i className="fa-solid fa-xmark" />
            </button>
          </div>
        </div>
      )}

      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/casos" element={<CasosPage />} />
        <Route path="/subsidios" element={<SubsidiosPage />} />
        <Route path="/contratos" element={<ContratosPage />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <DataStoreProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </DataStoreProvider>
  );
}

export default App;
