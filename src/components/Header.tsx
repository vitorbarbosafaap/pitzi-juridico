interface HeaderProps {
  updatedAt: string;
  onImportClick: () => void;
}

export function Header({ updatedAt, onImportClick }: HeaderProps) {
  return (
    <header
      style={{
        background: '#fff',
        borderBottom: '1px solid var(--border-default)',
        padding: '16px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 20,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div
          style={{
            width: 42, height: 42, borderRadius: 9, background: 'var(--pitzi-blue-950)', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'var(--font-brand)', fontWeight: 800, fontSize: 20,
          }}
        >
          P
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-product)', fontWeight: 900, fontSize: 20, lineHeight: 1.15, color: '#001133' }}>
            Acompanhamento jurídico
          </div>
          <div style={{ fontSize: 13, color: '#667799' }}>Carteira de contencioso · Legal Ops · Proteção de dispositivos</div>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 12, color: '#667799', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <i className="fa-solid fa-clock-rotate-left" /> Atualizado em {updatedAt}
        </span>
        <button
          onClick={onImportClick}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '9px 15px', borderRadius: 6,
            border: '1px solid var(--pitzi-blue-950)', background: '#fff', color: 'var(--pitzi-blue-950)',
            fontWeight: 700, fontSize: 14, cursor: 'pointer',
          }}
        >
          <i className="fa-solid fa-file-arrow-up" /> Importar planilha
        </button>
      </div>
    </header>
  );
}
