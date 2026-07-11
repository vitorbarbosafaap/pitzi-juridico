import type { SortDir, SortKey, TableRow } from '../../logic/derive';

interface Column { key: SortKey; label: string; align?: 'right' }

const COLUMNS: Column[] = [
  { key: 'numero', label: 'Nº processo' },
  { key: 'parte', label: 'Parte adversa' },
  { key: 'uf', label: 'UF / Comarca' },
  { key: 'tipo', label: 'Tipo' },
  { key: 'escritorio', label: 'Escritório' },
  { key: 'seguradora', label: 'Seguradora' },
  { key: 'status', label: 'Status' },
  { key: 'risco', label: 'Risco' },
  { key: 'valorCausa', label: 'Valor causa', align: 'right' },
  { key: 'valorProv', label: 'Provisão', align: 'right' },
  { key: 'prazo', label: 'Próx. prazo' },
];

interface ProcessosSectionProps {
  rows: TableRow[];
  nFiltered: number;
  sortKey: SortKey;
  sortDir: SortDir;
  onSort: (key: SortKey) => void;
}

export function ProcessosSection({ rows, nFiltered, sortKey, sortDir, onSort }: ProcessosSectionProps) {
  return (
    <>
      <h2 id="sec-processos" style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 9, scrollMarginTop: 70 }}>
        <i className="fa-solid fa-table-list" style={{ color: '#0055FF', fontSize: 15 }} /> Processos <span style={{ fontWeight: 500, fontSize: 14, color: '#667799' }}>({nFiltered})</span>
      </h2>
      <div style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', overflow: 'hidden', marginBottom: 32 }}>
        <div style={{ overflowX: 'auto', maxHeight: 560, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1180 }}>
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th
                    key={c.key}
                    className="th"
                    onClick={() => onSort(c.key)}
                    style={c.align === 'right' ? { textAlign: 'right' } : undefined}
                  >
                    {c.label} {sortKey === c.key ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i}>
                  <td className="cell" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#001133' }}>{r.numero}</td>
                  <td className="cell" style={{ color: '#001133', fontWeight: 700 }}>{r.parte}</td>
                  <td className="cell">{r.uf} · <span style={{ color: '#667799' }}>{r.comarca}</span></td>
                  <td className="cell">{r.tipo}</td>
                  <td className="cell">{r.escritorio}</td>
                  <td className="cell">{r.seguradora}</td>
                  <td className="cell">
                    <span style={{ display: 'inline-flex', alignItems: 'center', padding: '3px 9px', borderRadius: 9999, fontWeight: 700, fontSize: 11, background: r.statusBg, color: r.statusFg }}>{r.status}</span>
                  </td>
                  <td className="cell">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px', borderRadius: 9999, fontWeight: 700, fontSize: 11, background: r.riscoBg, color: r.riscoFg }}>
                      <span style={{ width: 6, height: 6, borderRadius: 9999, background: 'currentColor' }} />{r.risco}
                    </span>
                  </td>
                  <td className="cell" style={{ textAlign: 'right', color: '#3E485C' }}>{r.causaStr}</td>
                  <td className="cell" style={{ textAlign: 'right', fontWeight: 700, color: '#001133' }}>{r.provStr}</td>
                  <td className="cell"><span style={{ fontWeight: 700, color: r.prazoColor }}>{r.prazoStr}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
