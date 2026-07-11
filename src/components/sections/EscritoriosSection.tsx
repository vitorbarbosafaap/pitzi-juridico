import type { EscritorioStat } from '../../logic/derive';

export function EscritoriosSection({ escStats }: { escStats: EscritorioStat[] }) {
  return (
    <>
      <h2 id="sec-escritorios" style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 9, scrollMarginTop: 70 }}>
        <i className="fa-solid fa-briefcase" style={{ color: '#0055FF', fontSize: 15 }} /> Desempenho por escritório
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
        {escStats.map((e) => (
          <div key={e.nome} style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <span style={{ width: 36, height: 36, borderRadius: 8, background: e.color, color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900 }}>
                {e.inicial}
              </span>
              <div>
                <div style={{ fontWeight: 900, fontSize: 15, color: '#001133' }}>{e.nome}</div>
                <div style={{ fontSize: 12, color: '#667799' }}>{e.casos} processos · {e.ativos} ativos</div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderTop: '1px solid var(--border-default)' }}>
                <span style={{ fontSize: 13, color: '#667799' }}>Valor sob gestão</span>
                <strong style={{ color: '#001133' }}>{e.valorStr}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderTop: '1px solid var(--border-default)' }}>
                <span style={{ fontSize: 13, color: '#667799' }}>Tempo médio de tramitação</span>
                <strong style={{ color: '#001133' }}>{e.tempoMedio}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderTop: '1px solid var(--border-default)' }}>
                <span style={{ fontSize: 13, color: '#667799' }}>Provisão média / caso</span>
                <strong style={{ color: '#001133' }}>{e.provMedia}</strong>
              </div>
              <div style={{ paddingTop: 8 }}>
                <div style={{ fontSize: 11, color: '#667799', marginBottom: 6 }}>Distribuição de risco</div>
                <div style={{ display: 'flex', height: 9, borderRadius: 9999, overflow: 'hidden', background: '#E0E4EB' }}>
                  <div style={{ width: e.provavelPct, background: '#DC2626' }} />
                  <div style={{ width: e.possivelPct, background: '#D97706' }} />
                  <div style={{ width: e.remotaPct, background: '#059669' }} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
