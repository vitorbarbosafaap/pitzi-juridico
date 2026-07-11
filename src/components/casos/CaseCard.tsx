import type { DragEvent } from 'react';
import type { ProcessRecord } from '../../types';
import { RISCO_META } from '../../logic/derive';
import { fmt0, fmtDate, dUntil } from '../../utils/format';
import { TODAY } from '../../store/DataStore';

export function CaseCard({ record, onOpen, onDragStart }: {
  record: ProcessRecord;
  onOpen: () => void;
  onDragStart: (e: DragEvent) => void;
}) {
  const du = record.prazo ? dUntil(record.prazo, TODAY) : null;
  const prazoColor = du == null ? '#A3ADC2' : du < 0 ? '#B1181B' : du <= 7 ? '#B45309' : '#3E485C';
  const riscoMeta = RISCO_META[record.risco];

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onOpen}
      style={{
        background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8,
        boxShadow: 'var(--shadow-card)', padding: 12, cursor: 'grab', marginBottom: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: '#667799' }}>{record.numero}</span>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 7px', borderRadius: 9999, fontWeight: 700, fontSize: 10, background: riscoMeta.bg, color: riscoMeta.fg, flex: 'none' }}>
          {record.risco}
        </span>
      </div>
      <div style={{ fontWeight: 700, fontSize: 13, color: '#001133', marginTop: 6 }}>{record.parte}</div>
      <div style={{ fontSize: 11, color: '#667799', marginTop: 2 }}>{record.uf} · {record.comarca} · {record.escritorio}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8 }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: '#001133' }}>{fmt0(record.valorProv)}</span>
        <span style={{ fontSize: 11, fontWeight: 700, color: prazoColor }}>{fmtDate(record.prazo)}</span>
      </div>
    </div>
  );
}
