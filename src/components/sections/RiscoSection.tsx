import { AreaChart } from '../charts/AreaChart';
import { GroupedBars } from '../charts/GroupedBars';

interface RiscoProvBar { label: string; valorStr: string; pct: string; color: string; n: number }
interface Month { label: string; causa: number; prov: number }

interface RiscoSectionProps {
  riscoProvBars: RiscoProvBar[];
  months: Month[];
}

const cardStyle = { background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20 };

export function RiscoSection({ riscoProvBars, months }: RiscoSectionProps) {
  return (
    <>
      <h2 id="sec-risco" style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 9, scrollMarginTop: 70 }}>
        <i className="fa-solid fa-chart-line" style={{ color: '#0055FF', fontSize: 15 }} /> Análise de risco e exposição financeira
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: 16, marginBottom: 16 }}>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 16 }}>Provisão por classificação</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {riscoProvBars.map((r) => (
              <div key={r.label}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#3E485C' }}>
                    <span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 3, background: r.color, marginRight: 7 }} />
                    {r.label}
                  </span>
                  <span style={{ fontWeight: 900, fontSize: 15, color: '#001133' }}>{r.valorStr}</span>
                </div>
                <span style={{ display: 'block', height: 18, background: '#F0F3F9', borderRadius: 4, overflow: 'hidden' }}>
                  <span style={{ display: 'block', height: '100%', width: r.pct, background: r.color, borderRadius: 4 }} />
                </span>
                <div style={{ fontSize: 11, color: '#667799', marginTop: 4 }}>{r.n} processos</div>
              </div>
            ))}
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 6 }}>Evolução da exposição por mês de distribuição</div>
          <div style={{ fontSize: 12, color: '#667799', marginBottom: 14 }}>Provisão somada dos processos distribuídos em cada mês</div>
          <AreaChart pts={months.map((m) => ({ label: m.label, value: m.prov }))} />
        </div>
      </div>
      <div style={{ ...cardStyle, marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133' }}>Valor da causa × valor de condenação / provisão</div>
          <div style={{ display: 'flex', gap: 16, fontSize: 12 }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#3E485C' }}>
              <span style={{ width: 11, height: 11, borderRadius: 3, background: '#B7CFFF' }} />Valor da causa
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#3E485C' }}>
              <span style={{ width: 11, height: 11, borderRadius: 3, background: '#0055FF' }} />Condenação / provisão
            </span>
          </div>
        </div>
        <GroupedBars months={months} />
      </div>
    </>
  );
}
