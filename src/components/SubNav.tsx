const LINKS = [
  { href: '#sec-visao', label: 'Visão geral' },
  { href: '#sec-risco', label: 'Risco & exposição' },
  { href: '#sec-sinistros', label: 'Sinistros' },
  { href: '#sec-procon', label: 'PROCON / Senacon' },
  { href: '#sec-prazos', label: 'Prazos críticos' },
  { href: '#sec-processos', label: 'Processos' },
  { href: '#sec-escritorios', label: 'Escritórios' },
];

export function SubNav() {
  return (
    <nav
      style={{
        position: 'sticky', top: 0, zIndex: 20, background: 'rgba(255,255,255,.92)',
        backdropFilter: 'blur(4px)', borderBottom: '1px solid var(--border-default)',
        padding: '0 32px', display: 'flex', gap: 4, overflowX: 'auto',
      }}
    >
      {LINKS.map((l) => (
        <a
          key={l.href}
          href={l.href}
          style={{
            padding: '13px 12px', fontSize: 13, fontWeight: 700, color: '#3E485C',
            whiteSpace: 'nowrap', borderBottom: '2px solid transparent', textDecoration: 'none',
          }}
        >
          {l.label}
        </a>
      ))}
    </nav>
  );
}
