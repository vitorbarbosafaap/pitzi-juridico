interface KpiRowProps {
  nFiltered: number;
  kpiAtivos: number;
  kpiContingencia: string;
  kpiPrazos7: number;
  kpiTutelas: number;
  kpiPagAtraso: number;
  rd: { provavelPct: string; possivelPct: string; remotaPct: string };
}

const cardStyle = { background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 16 };
const captionStyle = { fontSize: 11, fontWeight: 700, color: '#667799', textTransform: 'uppercase' as const, letterSpacing: '.04em' };

export function KpiRow({ nFiltered, kpiAtivos, kpiContingencia, kpiPrazos7, kpiTutelas, kpiPagAtraso, rd }: KpiRowProps) {
  return (
    <div id="sec-visao" style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 14, marginBottom: 28 }}>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span style={captionStyle}>Processos ativos</span>
          <i className="fa-solid fa-scale-balanced" style={{ color: '#0055FF' }} />
        </div>
        <div style={{ fontWeight: 900, fontSize: 30, color: '#001133', marginTop: 8, lineHeight: 1 }}>{kpiAtivos}</div>
        <div style={{ fontSize: 12, color: '#667799', marginTop: 4 }}>de {nFiltered} na carteira</div>
      </div>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span style={captionStyle}>Contingência total</span>
          <i className="fa-solid fa-sack-dollar" style={{ color: '#0055FF' }} />
        </div>
        <div style={{ fontWeight: 900, fontSize: 26, color: '#001133', marginTop: 8, lineHeight: 1.05 }}>{kpiContingencia}</div>
        <div style={{ fontSize: 12, color: '#667799', marginTop: 4 }}>provisão consolidada</div>
      </div>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span style={captionStyle}>Prazos ≤ 7 dias</span>
          <i className="fa-solid fa-hourglass-half" style={{ color: '#DC2626' }} />
        </div>
        <div style={{ fontWeight: 900, fontSize: 30, color: '#B1181B', marginTop: 8, lineHeight: 1 }}>{kpiPrazos7}</div>
        <div style={{ fontSize: 12, color: '#667799', marginTop: 4 }}>vencendo nesta semana</div>
      </div>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span style={captionStyle}>Tutelas pendentes</span>
          <i className="fa-solid fa-gavel" style={{ color: '#D97706' }} />
        </div>
        <div style={{ fontWeight: 900, fontSize: 30, color: '#92400E', marginTop: 8, lineHeight: 1 }}>{kpiTutelas}</div>
        <div style={{ fontSize: 12, color: '#667799', marginTop: 4 }}>antecipadas a cumprir</div>
      </div>
      <div style={cardStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <span style={captionStyle}>Pagam. em atraso</span>
          <i className="fa-solid fa-triangle-exclamation" style={{ color: '#DC2626' }} />
        </div>
        <div style={{ fontWeight: 900, fontSize: 30, color: '#B1181B', marginTop: 8, lineHeight: 1 }}>{kpiPagAtraso}</div>
        <div style={{ fontSize: 12, color: '#667799', marginTop: 4 }}>condenações em atraso</div>
      </div>
      <div style={cardStyle}>
        <span style={captionStyle}>Classificação de risco</span>
        <div style={{ display: 'flex', height: 9, borderRadius: 9999, overflow: 'hidden', margin: '12px 0 10px', background: '#E0E4EB' }}>
          <div style={{ width: rd.provavelPct, background: '#DC2626' }} />
          <div style={{ width: rd.possivelPct, background: '#D97706' }} />
          <div style={{ width: rd.remotaPct, background: '#059669' }} />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3, fontSize: 11 }}>
          <span style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#3E485C' }}><span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: 9999, background: '#DC2626', marginRight: 5 }} />Provável</span>
            <strong style={{ color: '#001133' }}>{rd.provavelPct}</strong>
          </span>
          <span style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#3E485C' }}><span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: 9999, background: '#D97706', marginRight: 5 }} />Possível</span>
            <strong style={{ color: '#001133' }}>{rd.possivelPct}</strong>
          </span>
          <span style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#3E485C' }}><span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: 9999, background: '#059669', marginRight: 5 }} />Remota</span>
            <strong style={{ color: '#001133' }}>{rd.remotaPct}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
