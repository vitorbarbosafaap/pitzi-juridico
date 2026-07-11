interface ProconEstado { uf: string; n: number; pct: string; barColor: string; portalLabel: string; tagBg: string; tagFg: string }
interface ProconStatusStat { label: string; n: number; bg: string; fg: string }

interface ProconSectionProps {
  proconEstados: ProconEstado[];
  proconStatusStats: ProconStatusStat[];
  semPortalList: string;
}

const cardStyle = { background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', padding: 20 };

export function ProconSection({ proconEstados, proconStatusStats, semPortalList }: ProconSectionProps) {
  return (
    <>
      <h2 id="sec-procon" style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 9, scrollMarginTop: 70 }}>
        <i className="fa-solid fa-building-columns" style={{ color: '#0055FF', fontSize: 15 }} /> PROCON / Senacon
      </h2>
      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 32 }}>
        <div style={cardStyle}>
          <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 14 }}>Reclamações por estado</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {proconEstados.map((p) => (
              <div key={p.uf} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}>
                <span style={{ width: 26, fontWeight: 700, color: '#001133' }}>{p.uf}</span>
                <span style={{ flex: 1, height: 16, background: '#F0F3F9', borderRadius: 4, overflow: 'hidden' }}>
                  <span style={{ display: 'block', height: '100%', width: p.pct, background: p.barColor, borderRadius: 4 }} />
                </span>
                <strong style={{ width: 22, textAlign: 'right', color: '#001133' }}>{p.n}</strong>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '2px 8px', borderRadius: 9999, fontWeight: 700, fontSize: 10, background: p.tagBg, color: p.tagFg, width: 118, justifyContent: 'center' }}>
                  {p.portalLabel}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={cardStyle}>
            <div style={{ fontWeight: 700, fontSize: 14, color: '#001133', marginBottom: 14 }}>Status de resposta</div>
            <div style={{ display: 'flex', gap: 10 }}>
              {proconStatusStats.map((s) => (
                <div key={s.label} style={{ flex: 1, textAlign: 'center', padding: '14px 8px', borderRadius: 8, background: s.bg }}>
                  <div style={{ fontWeight: 900, fontSize: 28, color: s.fg, lineHeight: 1 }}>{s.n}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: s.fg, marginTop: 5 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 8, padding: 16, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <i className="fa-solid fa-triangle-exclamation" style={{ color: '#D97706', marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 700, fontSize: 14, color: '#92400E' }}>Estados sem registro no portal</div>
              <div style={{ fontSize: 13, color: '#92400E', marginTop: 3 }}>
                Reclamações em <strong>{semPortalList}</strong> não têm portal Proconsumidor registrado — resposta e protocolo exigem acompanhamento manual.
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
