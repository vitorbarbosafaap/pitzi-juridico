import { useMemo, useState } from 'react';
import { useDataStore } from '../store/DataStore';
import { STATUS_OPTIONS } from '../types';
import type { ProcessRecord } from '../types';
import { KanbanColumn } from '../components/casos/KanbanColumn';
import { CaseDetailModal } from '../components/casos/CaseDetailModal';

export function CasosPage() {
  const { all, updateStatus } = useDataStore();
  const [q, setQ] = useState('');
  const [openCase, setOpenCase] = useState<ProcessRecord | null>(null);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) return all;
    return all.filter((r) => r.numero.toLowerCase().includes(query) || r.parte.toLowerCase().includes(query) || r.comarca.toLowerCase().includes(query));
  }, [all, q]);

  const byStatus = useMemo(() => {
    const map = new Map<string, ProcessRecord[]>();
    STATUS_OPTIONS.forEach((s) => map.set(s, []));
    filtered.forEach((r) => map.get(r.status)?.push(r));
    return map;
  }, [filtered]);

  return (
    <div style={{ padding: '24px 32px 32px', maxWidth: 1440, margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 106px)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flex: 'none' }}>
        <h2 style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: 0, display: 'flex', alignItems: 'center', gap: 9 }}>
          <i className="fa-solid fa-table-columns" style={{ color: '#0055FF', fontSize: 15 }} /> Gestão de casos
        </h2>
        <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', background: '#fff', border: '1px solid var(--border-input)', borderRadius: 6, width: 280 }}>
          <i className="fa-solid fa-magnifying-glass" style={{ color: '#A3ADC2' }} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar caso..."
            style={{ border: 0, outline: 0, background: 'transparent', fontSize: 13, color: '#001133', width: '100%' }}
          />
        </span>
      </div>
      <div style={{ fontSize: 12, color: '#667799', marginBottom: 12, flex: 'none' }}>
        Arraste um cartão entre colunas para mudar o status do caso. Clique em um cartão para ver detalhes e tarefas.
      </div>
      <div style={{ display: 'flex', gap: 14, overflowX: 'auto', flex: 1, paddingBottom: 8 }}>
        {STATUS_OPTIONS.map((status) => (
          <KanbanColumn
            key={status}
            status={status}
            records={byStatus.get(status) || []}
            onDrop={(id, newStatus) => updateStatus(id, newStatus)}
            onOpenCase={setOpenCase}
          />
        ))}
      </div>
      {openCase && <CaseDetailModal record={openCase} onClose={() => setOpenCase(null)} />}
    </div>
  );
}
