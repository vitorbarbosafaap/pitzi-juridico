import type { PrazoCritico } from '../../logic/derive';

export function PrazosCriticosSection({ prazosCriticos }: { prazosCriticos: PrazoCritico[] }) {
  return (
    <>
      <h2 id="sec-prazos" style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 17, color: '#001133', margin: '0 0 14px', display: 'flex', alignItems: 'center', gap: 9, scrollMarginTop: 70 }}>
        <i className="fa-solid fa-bell" style={{ color: '#DC2626', fontSize: 15 }} /> Prazos e alertas críticos
      </h2>
      <div style={{ background: '#fff', border: '1px solid var(--border-default)', borderRadius: 8, boxShadow: 'var(--shadow-card)', overflow: 'hidden', marginBottom: 32 }}>
        <div style={{ overflowX: 'auto', maxHeight: 420, overflowY: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
            <thead>
              <tr>
                <th className="th">Alerta</th>
                <th className="th">Nº do processo</th>
                <th className="th">Parte adversa</th>
                <th className="th">UF</th>
                <th className="th">Escritório</th>
                <th className="th">Prazo</th>
                <th className="th">Descrição</th>
                <th className="th">Situação</th>
              </tr>
            </thead>
            <tbody>
              {prazosCriticos.map((r, i) => (
                <tr key={i} style={{ background: r.rowBg }}>
                  <td className="cell">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 9px', borderRadius: 9999, fontWeight: 700, fontSize: 11, background: r.alertBg, color: r.alertFg }}>
                      <i className={r.alertIcon} />{r.alertLabel}
                    </span>
                  </td>
                  <td className="cell" style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#001133' }}>{r.numero}</td>
                  <td className="cell" style={{ color: '#001133', fontWeight: 700 }}>{r.parte}</td>
                  <td className="cell">{r.uf}</td>
                  <td className="cell">{r.escritorio}</td>
                  <td className="cell">
                    <span style={{ fontWeight: 700, color: r.prazoColor }}>{r.prazoStr}</span>
                    <span style={{ display: 'block', fontSize: 11, color: '#667799' }}>{r.prazoRel}</span>
                  </td>
                  <td className="cell">{r.descr}</td>
                  <td className="cell">{r.situacao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
