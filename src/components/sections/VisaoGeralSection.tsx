import { Donut } from '../charts/Donut';

interface TipoLegendItem { label: string; value: number; color: string; pct: string }
interface UfBar { label: string; value: number; pct: string }
interface EscritorioBar { label: string; value: number; pct: string; color: string; valor: string }

interface VisaoGeralSectionProps {
  donutSegs: { value: number; color: string }[];
  totalFiltered: number;
  tipoLegend: TipoLegendItem[];
  ufBars: UfBar[];
  escritorioBars: EscritorioBar[];
}

const cardStyle = { background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20 };

export function VisaoGeralSection({ donutSegs, totalFiltered, tipoLegend, ufBars, escritorioBars }: VisaoGeralSectionProps) {
  return (
    <>
      <h2 style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 9 }}>
        <i className="fa-solid fa-chart-pie" style={{ color: '#0055FF', fontSize: 15 }} /> Visão geral da carteira
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16, marginBottom: 32 }}>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 14 }}>Distribuição por tipo de demanda</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div><Donut segs={donutSegs} centerTop={totalFiltered} centerSub="processos" /></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, flex: 1 }}>
              {tipoLegend.map((t) => (
                <div key={t.label} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
                  <span style={{ width: 11, height: 11, borderRadius: 3, background: t.color, flex: 'none' }} />
                  <span style={{ color: '#3E485C', flex: 1 }}>{t.label}</span>
                  <strong style={{ color: '#001133' }}>{t.value}</strong>
                  <span style={{ color: '#667799', width: 42, textAlign: 'right' }}>{t.pct}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 14 }}>Volume por estado / UF</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {ufBars.map((b) => (
              <div key={b.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                <span style={{ width: 26, fontWeight: 700, color: '#001133' }}>{b.label}</span>
                <span style={{ flex: 1, height: 16, background: '#F0F3F9', borderRadius: 4, overflow: 'hidden' }}>
                  <span style={{ display: 'block', height: '100%', width: b.pct, background: '#0055FF', borderRadius: 4 }} />
                </span>
                <strong style={{ width: 26, textAlign: 'right', color: '#001133' }}>{b.value}</strong>
              </div>
            ))}
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 14 }}>Distribuição por escritório</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {escritorioBars.map((e) => (
              <div key={e.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5 }}>
                  <span style={{ color: '#3E485C', fontWeight: 700 }}>
                    <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 3, background: e.color, marginRight: 7 }} />
                    {e.label}
                  </span>
                  <span style={{ color: '#001133' }}><strong>{e.value}</strong> casos</span>
                </div>
                <span style={{ display: 'block', height: 16, background: '#F0F3F9', borderRadius: 4, overflow: 'hidden' }}>
                  <span style={{ display: 'block', height: '100%', width: e.pct, background: e.color, borderRadius: 4 }} />
                </span>
                <div style={{ fontSize: 11, color: '#667799', marginTop: 4 }}>{e.valor} sob gestão</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
