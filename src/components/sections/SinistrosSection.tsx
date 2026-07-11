import { Donut } from '../charts/Donut';

interface SegStat { nome: string; casos: number; valorStr: string; color: string }
interface RegStat { label: string; n: number; bg: string; fg: string; desc: string }

interface SinistrosSectionProps {
  sinistroDonutSegs: { value: number; color: string }[];
  sinistrosCount: number;
  segStats: SegStat[];
  regStats: RegStat[];
  prazosRiscoCount: number;
}

const cardStyle = { background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20 };

export function SinistrosSection({ sinistroDonutSegs, sinistrosCount, segStats, regStats, prazosRiscoCount }: SinistrosSectionProps) {
  return (
    <>
      <h2 id="sec-sinistros" style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 9, scrollMarginTop: 70 }}>
        <i className="fa-solid fa-shield-halved" style={{ color: '#0055FF', fontSize: 15 }} /> Sinistros e regulação
      </h2>
      <div style={{ fontSize: 12, color: '#667799', marginBottom: 14 }}>Casos administrativos sob a Lei nº 15.040/2024 (novo marco do contrato de seguro)</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.3fr 0.9fr', gap: 16, marginBottom: 32 }}>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 14 }}>Por seguradora</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div><Donut segs={sinistroDonutSegs} size={128} thick={22} centerTop={sinistrosCount} centerSub="sinistros" /></div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, flex: 1 }}>
              {segStats.map((s) => (
                <div key={s.nome}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 13, fontWeight: 700, color: '#001133' }}>
                    <span style={{ width: 11, height: 11, borderRadius: 3, background: s.color }} />
                    {s.nome}
                  </div>
                  <div style={{ fontSize: 12, color: '#667799', marginTop: 2 }}>{s.casos} casos · {s.valorStr}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 14 }}>Status de regulação, negativas e resolução contratual</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {regStats.map((r) => (
              <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, padding: '9px 12px', border: '1px solid var(--border-default)', borderRadius: 6 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 9px', borderRadius: 9999, fontWeight: 700, fontSize: 11, background: r.bg, color: r.fg }}>
                  <span style={{ width: 6, height: 6, borderRadius: 9999, background: 'currentColor' }} />{r.label}
                </span>
                <span style={{ flex: 1, color: '#667799' }}>{r.desc}</span>
                <strong style={{ color: '#001133', fontSize: 15 }}>{r.n}</strong>
              </div>
            ))}
          </div>
        </div>
        <div style={{ background: 'var(--pitzi-blue-950)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#B7CFFF', fontWeight: 700 }}>
              <i className="fa-solid fa-stopwatch" /> Prazos regulatórios em risco
            </div>
            <div style={{ fontWeight: 900, fontSize: 48, lineHeight: 1, marginTop: 14, color: '#fff' }}>{prazosRiscoCount}</div>
            <div style={{ fontSize: 13, color: '#B7CFFF', marginTop: 6 }}>regulações próximas do limite legal de resposta</div>
          </div>
          <div style={{ fontSize: 12, color: '#8FA6D6', marginTop: 18, borderTop: '1px solid rgba(255,255,255,.12)', paddingTop: 12 }}>
            Lei nº 15.040/2024 exige resposta e regulação em prazos determinados — monitorar para evitar mora.
          </div>
        </div>
      </div>
    </>
  );
}
