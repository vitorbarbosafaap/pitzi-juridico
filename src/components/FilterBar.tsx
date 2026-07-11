import type { CSSProperties } from 'react';
import type { Filters } from '../types';
import { ESCRITORIO_OPTIONS, RISCO_OPTIONS, SEGURADORA_OPTIONS, STATUS_OPTIONS, TIPO_OPTIONS, UF_OPTIONS } from '../types';

interface FilterBarProps {
  q: string;
  onQChange: (v: string) => void;
  filters: Filters;
  onFilterChange: (key: keyof Filters, value: string) => void;
  onReset: () => void;
  nFiltered: number;
  nTotal: number;
}

const labelStyle: CSSProperties = { display: 'flex', flexDirection: 'column', gap: 5 };
const captionStyle: CSSProperties = {
  fontSize: 11, fontWeight: 700, color: '#667799', textTransform: 'uppercase', letterSpacing: '.04em',
};
const selectStyle: CSSProperties = {
  padding: '9px 12px', border: '1px solid var(--border-input)', borderRadius: 6, fontSize: 14, color: '#001133', background: '#fff',
};

function FilterSelect({
  caption, value, onChange, options, allLabel = 'Todos',
}: { caption: string; value: string; onChange: (v: string) => void; options: string[]; allLabel?: string }) {
  return (
    <label style={labelStyle}>
      <span style={captionStyle}>{caption}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={selectStyle}>
        <option value="Todos">{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function FilterBar({ q, onQChange, filters, onFilterChange, onReset, nFiltered, nTotal }: FilterBarProps) {
  return (
    <div style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: '14px 16px', marginBottom: 22 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
        <label style={{ ...labelStyle, flex: 1, minWidth: 220 }}>
          <span style={captionStyle}>Buscar</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '9px 12px', background: '#fff', border: '1px solid var(--border-input)', borderRadius: 6 }}>
            <i className="fa-solid fa-magnifying-glass" style={{ color: '#A3ADC2' }} />
            <input
              value={q}
              onChange={(e) => onQChange(e.target.value)}
              placeholder="Nº do processo, parte adversa ou comarca"
              style={{ border: 0, outline: 0, background: 'transparent', fontSize: 14, color: '#001133', width: '100%' }}
            />
          </span>
        </label>
        <FilterSelect caption="Estado" value={filters.uf} onChange={(v) => onFilterChange('uf', v)} options={UF_OPTIONS} />
        <FilterSelect caption="Tipo" value={filters.tipo} onChange={(v) => onFilterChange('tipo', v)} options={TIPO_OPTIONS} />
        <FilterSelect caption="Escritório" value={filters.escritorio} onChange={(v) => onFilterChange('escritorio', v)} options={ESCRITORIO_OPTIONS} />
        <FilterSelect caption="Seguradora" value={filters.seguradora} onChange={(v) => onFilterChange('seguradora', v)} options={SEGURADORA_OPTIONS} allLabel="Todas" />
        <FilterSelect caption="Status" value={filters.status} onChange={(v) => onFilterChange('status', v)} options={STATUS_OPTIONS} />
        <FilterSelect caption="Risco" value={filters.risco} onChange={(v) => onFilterChange('risco', v)} options={RISCO_OPTIONS} />
        <button
          onClick={onReset}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 13px', borderRadius: 6,
            border: '1px solid var(--border-input)', background: '#fff', color: '#3E485C', fontWeight: 700,
            fontSize: 13, cursor: 'pointer', height: 38,
          }}
        >
          <i className="fa-solid fa-arrow-rotate-left" /> Limpar
        </button>
      </div>
      <div style={{ marginTop: 11, fontSize: 12, color: '#667799', display: 'flex', alignItems: 'center', gap: 6 }}>
        <i className="fa-solid fa-filter" style={{ color: '#0055FF' }} /> Exibindo <strong style={{ color: '#001133' }}>{nFiltered}</strong> de {nTotal} processos — filtros aplicados a todos os indicadores e gráficos.
      </div>
    </div>
  );
}
