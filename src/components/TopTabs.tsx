import { NavLink } from 'react-router-dom';

const TABS = [
  { to: '/', label: 'Dashboard', icon: 'fa-solid fa-gauge-high' },
  { to: '/casos', label: 'Gestão de casos', icon: 'fa-solid fa-table-columns' },
  { to: '/subsidios', label: 'Subsídios (IA)', icon: 'fa-solid fa-wand-magic-sparkles' },
  { to: '/contratos', label: 'Análise de contratos (IA)', icon: 'fa-solid fa-file-contract' },
];

export function TopTabs() {
  return (
    <div style={{ background: 'var(--pitzi-blue-950)', padding: '0 32px', display: 'flex', gap: 4, overflowX: 'auto' }}>
      {TABS.map((t) => (
        <NavLink
          key={t.to}
          to={t.to}
          end={t.to === '/'}
          style={({ isActive }) => ({
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '12px 16px', fontSize: 13, fontWeight: 700,
            color: isActive ? '#fff' : '#8FA6D6', whiteSpace: 'nowrap', borderBottom: isActive ? '2px solid #0055FF' : '2px solid transparent',
            textDecoration: 'none',
          })}
        >
          <i className={t.icon} /> {t.label}
        </NavLink>
      ))}
    </div>
  );
}
