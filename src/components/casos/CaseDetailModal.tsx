import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { ProcessRecord } from '../../types';
import { useDataStore } from '../../store/DataStore';
import { fmt2, fmtDate } from '../../utils/format';

function uid() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function CaseDetailModal({ record, onClose }: { record: ProcessRecord; onClose: () => void }) {
  const { tasksFor, setTasksFor } = useDataStore();
  const navigate = useNavigate();
  const tasks = tasksFor(record.numero);
  const [novaTarefa, setNovaTarefa] = useState('');

  const addTask = () => {
    const text = novaTarefa.trim();
    if (!text) return;
    setTasksFor(record.numero, [...tasks, { id: uid(), text, done: false }]);
    setNovaTarefa('');
  };

  const toggleTask = (id: string) => {
    setTasksFor(record.numero, tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  const removeTask = (id: string) => {
    setTasksFor(record.numero, tasks.filter((t) => t.id !== id));
  };

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,17,51,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, padding: 20 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: '#fff', borderRadius: 12, width: 560, maxWidth: '100%', maxHeight: '85vh', overflowY: 'auto', boxShadow: 'var(--shadow-lg)' }}
      >
        <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border-default)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#667799' }}>{record.numero}</div>
            <div style={{ fontWeight: 900, fontSize: 17, color: '#001133', marginTop: 2 }}>{record.parte}</div>
          </div>
          <button onClick={onClose} style={{ border: 0, background: 'transparent', cursor: 'pointer', fontSize: 16, color: '#667799' }}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>

        <div style={{ padding: '18px 22px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: 13 }}>
          <div><span style={{ color: '#667799' }}>Tipo</span><div style={{ fontWeight: 700, color: '#001133' }}>{record.tipo}</div></div>
          <div><span style={{ color: '#667799' }}>UF / Comarca</span><div style={{ fontWeight: 700, color: '#001133' }}>{record.uf} · {record.comarca}</div></div>
          <div><span style={{ color: '#667799' }}>Escritório</span><div style={{ fontWeight: 700, color: '#001133' }}>{record.escritorio}</div></div>
          <div><span style={{ color: '#667799' }}>Seguradora</span><div style={{ fontWeight: 700, color: '#001133' }}>{record.seguradora}</div></div>
          <div><span style={{ color: '#667799' }}>Valor da causa</span><div style={{ fontWeight: 700, color: '#001133' }}>{fmt2(record.valorCausa)}</div></div>
          <div><span style={{ color: '#667799' }}>Provisão</span><div style={{ fontWeight: 700, color: '#001133' }}>{fmt2(record.valorProv)}</div></div>
          <div><span style={{ color: '#667799' }}>Próximo prazo</span><div style={{ fontWeight: 700, color: '#001133' }}>{fmtDate(record.prazo)} — {record.descr}</div></div>
          <div><span style={{ color: '#667799' }}>Distribuição</span><div style={{ fontWeight: 700, color: '#001133' }}>{fmtDate(record.dataDist)}</div></div>
        </div>

        <div style={{ padding: '0 22px 18px' }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: '#001133', marginBottom: 8 }}>Tarefas do caso</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 8 }}>
            {tasks.map((t) => (
              <div key={t.id} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                <input type="checkbox" checked={t.done} onChange={() => toggleTask(t.id)} />
                <span style={{ flex: 1, textDecoration: t.done ? 'line-through' : 'none', color: t.done ? '#A3ADC2' : '#3E485C' }}>{t.text}</span>
                <button onClick={() => removeTask(t.id)} style={{ border: 0, background: 'transparent', cursor: 'pointer', color: '#A3ADC2' }}>
                  <i className="fa-solid fa-trash" />
                </button>
              </div>
            ))}
            {tasks.length === 0 && <div style={{ fontSize: 12, color: '#A3ADC2' }}>Nenhuma tarefa ainda.</div>}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              value={novaTarefa}
              onChange={(e) => setNovaTarefa(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
              placeholder="Nova tarefa..."
              style={{ flex: 1, padding: '8px 10px', border: '1px solid var(--border-input)', borderRadius: 6, fontSize: 13 }}
            />
            <button onClick={addTask} style={{ padding: '8px 12px', border: '1px solid var(--border-input)', borderRadius: 6, background: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}>
              Adicionar
            </button>
          </div>
        </div>

        <div style={{ padding: '14px 22px', borderTop: '1px solid var(--border-default)', display: 'flex', gap: 10 }}>
          <button
            onClick={() => navigate(`/subsidios?caso=${encodeURIComponent(record.numero)}`)}
            style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px 12px', borderRadius: 6, border: 0, background: 'var(--pitzi-blue-600)', color: '#fff', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
          >
            <i className="fa-solid fa-wand-magic-sparkles" /> Gerar subsídio
          </button>
          <button
            onClick={() => navigate('/contratos')}
            style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 7, padding: '10px 12px', borderRadius: 6, border: '1px solid var(--pitzi-blue-950)', background: '#fff', color: 'var(--pitzi-blue-950)', fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
          >
            <i className="fa-solid fa-file-contract" /> Analisar contrato
          </button>
        </div>
      </div>
    </div>
  );
}
