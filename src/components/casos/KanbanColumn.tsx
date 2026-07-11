import { useState } from 'react';
import type { DragEvent } from 'react';
import type { ProcessRecord, Status } from '../../types';
import { STATUS_META } from '../../logic/derive';
import { CaseCard } from './CaseCard';

export function KanbanColumn({ status, records, onDrop, onOpenCase }: {
  status: Status;
  records: ProcessRecord[];
  onDrop: (id: number, status: Status) => void;
  onOpenCase: (record: ProcessRecord) => void;
}) {
  const [isOver, setIsOver] = useState(false);
  const meta = STATUS_META[status];

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setIsOver(true); }}
      onDragLeave={() => setIsOver(false)}
      onDrop={(e: DragEvent) => {
        e.preventDefault();
        setIsOver(false);
        const id = Number(e.dataTransfer.getData('text/plain'));
        if (!Number.isNaN(id)) onDrop(id, status);
      }}
      style={{
        background: isOver ? '#F2F2FF' : '#F7F9FC', border: '1px solid var(--border-default)', borderRadius: 8,
        padding: 10, minWidth: 260, width: 260, flex: 'none', display: 'flex', flexDirection: 'column', maxHeight: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 4px 10px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 9px', borderRadius: 9999, fontWeight: 700, fontSize: 11, background: meta.bg, color: meta.fg }}>
          {status}
        </span>
        <span style={{ fontSize: 12, color: '#667799', marginLeft: 'auto' }}>{records.length}</span>
      </div>
      <div style={{ overflowY: 'auto', flex: 1, padding: '0 2px' }}>
        {records.map((r) => (
          <CaseCard
            key={r.id}
            record={r}
            onOpen={() => onOpenCase(r)}
            onDragStart={(e) => e.dataTransfer.setData('text/plain', String(r.id))}
          />
        ))}
        {records.length === 0 && (
          <div style={{ fontSize: 12, color: '#A3ADC2', textAlign: 'center', padding: '20px 8px' }}>Nenhum caso</div>
        )}
      </div>
    </div>
  );
}
