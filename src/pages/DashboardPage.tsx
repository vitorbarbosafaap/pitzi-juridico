import { useMemo, useState } from 'react';
import { SubNav } from '../components/SubNav';
import { FilterBar } from '../components/FilterBar';
import { KpiRow } from '../components/KpiRow';
import { VisaoGeralSection } from '../components/sections/VisaoGeralSection';
import { RiscoSection } from '../components/sections/RiscoSection';
import { SinistrosSection } from '../components/sections/SinistrosSection';
import { ProconSection } from '../components/sections/ProconSection';
import { PrazosCriticosSection } from '../components/sections/PrazosCriticosSection';
import { ProcessosSection } from '../components/sections/ProcessosSection';
import { EscritoriosSection } from '../components/sections/EscritoriosSection';
import { useDataStore, TODAY } from '../store/DataStore';
import type { Filters } from '../types';
import {
  deriveEscritorios, deriveKpis, deriveMonths, derivePrazosCriticos, deriveProcon,
  deriveRisco, deriveSinistros, deriveTable, deriveVisaoGeral, filterRecords,
} from '../logic/derive';
import type { SortDir, SortKey } from '../logic/derive';

const DEFAULT_FILTERS: Filters = { uf: 'Todos', tipo: 'Todos', escritorio: 'Todos', seguradora: 'Todos', status: 'Todos', risco: 'Todos' };

export function DashboardPage() {
  const { all } = useDataStore();
  const [q, setQ] = useState('');
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sortKey, setSortKey] = useState<SortKey>('prazo');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const filtered = useMemo(() => filterRecords(all, filters, q), [all, filters, q]);
  const kpis = useMemo(() => deriveKpis(filtered, TODAY), [filtered]);
  const visaoGeral = useMemo(() => deriveVisaoGeral(filtered), [filtered]);
  const risco = useMemo(() => deriveRisco(filtered), [filtered]);
  const months = useMemo(() => deriveMonths(filtered, TODAY), [filtered]);
  const sinistros = useMemo(() => deriveSinistros(filtered), [filtered]);
  const procon = useMemo(() => deriveProcon(filtered), [filtered]);
  const prazosCriticos = useMemo(() => derivePrazosCriticos(filtered, TODAY), [filtered]);
  const rows = useMemo(() => deriveTable(filtered, sortKey, sortDir, TODAY), [filtered, sortKey, sortDir]);
  const escStats = useMemo(() => deriveEscritorios(filtered, TODAY), [filtered]);

  const handleFilterChange = (key: keyof Filters, value: string) => setFilters((f) => ({ ...f, [key]: value }));
  const handleReset = () => { setQ(''); setFilters(DEFAULT_FILTERS); };
  const handleSortKey = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  return (
    <>
      <SubNav />
      <div style={{ padding: '24px 32px 64px', maxWidth: 1440, margin: '0 auto' }}>
        <FilterBar
          q={q}
          onQChange={setQ}
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleReset}
          nFiltered={filtered.length}
          nTotal={all.length}
        />

        <KpiRow
          nFiltered={filtered.length}
          kpiAtivos={kpis.kpiAtivos}
          kpiContingencia={kpis.kpiContingencia}
          kpiPrazos7={kpis.kpiPrazos7}
          kpiTutelas={kpis.kpiTutelas}
          kpiPagAtraso={kpis.kpiPagAtraso}
          rd={kpis.rd}
        />

        <VisaoGeralSection
          donutSegs={visaoGeral.donutSegs}
          totalFiltered={filtered.length}
          tipoLegend={visaoGeral.tipoLegend}
          ufBars={visaoGeral.ufBars}
          escritorioBars={visaoGeral.escritorioBars}
        />

        <RiscoSection riscoProvBars={risco.riscoProvBars} months={months} />

        <SinistrosSection
          sinistroDonutSegs={sinistros.sinistroDonutSegs}
          sinistrosCount={sinistros.sinistrosCount}
          segStats={sinistros.segStats}
          regStats={sinistros.regStats}
          prazosRiscoCount={sinistros.prazosRiscoCount}
        />

        <ProconSection
          proconEstados={procon.proconEstados}
          proconStatusStats={procon.proconStatusStats}
          semPortalList={procon.semPortalList}
        />

        <PrazosCriticosSection prazosCriticos={prazosCriticos} />

        <ProcessosSection rows={rows} nFiltered={filtered.length} sortKey={sortKey} sortDir={sortDir} onSort={handleSortKey} />

        <EscritoriosSection escStats={escStats} />
      </div>
    </>
  );
}
