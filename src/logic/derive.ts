import type { Filters, ProcessRecord, Risco, Status } from '../types';
import { dUntil, fmt0, fmt2, fmtDate } from '../utils/format';

export const STATUS_META: Record<Status, { bg: string; fg: string }> = {
  Ativo: { bg: '#CCDDFF', fg: '#001133' },
  Aguardando: { bg: '#E0E4EB', fg: '#3E485C' },
  Sentença: { bg: '#FDE68A', fg: '#92400E' },
  'Cumprimento de Sentença': { bg: '#0055FF', fg: '#fff' },
  Recurso: { bg: '#B7CFFF', fg: '#002266' },
  Encerrado: { bg: '#A7F3D0', fg: '#065F46' },
};

export const RISCO_META: Record<Risco, { bg: string; fg: string; c: string }> = {
  Provável: { bg: '#FECACA', fg: '#7F1D1D', c: '#DC2626' },
  Possível: { bg: '#FDE68A', fg: '#92400E', c: '#D97706' },
  Remota: { bg: '#A7F3D0', fg: '#065F46', c: '#059669' },
};

const RISCO_RANK: Record<Risco, number> = { Provável: 3, Possível: 2, Remota: 1 };

export type SortKey =
  | 'numero' | 'parte' | 'uf' | 'tipo' | 'escritorio' | 'seguradora'
  | 'status' | 'risco' | 'valorCausa' | 'valorProv' | 'prazo';
export type SortDir = 'asc' | 'desc';

export function filterRecords(all: ProcessRecord[], f: Filters, q: string): ProcessRecord[] {
  const query = q.trim().toLowerCase();
  return all.filter((r) => {
    if (f.uf !== 'Todos' && r.uf !== f.uf) return false;
    if (f.tipo !== 'Todos' && r.tipo !== f.tipo) return false;
    if (f.escritorio !== 'Todos' && r.escritorio !== f.escritorio) return false;
    if (f.seguradora !== 'Todos' && r.seguradora !== f.seguradora) return false;
    if (f.status !== 'Todos' && r.status !== f.status) return false;
    if (f.risco !== 'Todos' && r.risco !== f.risco) return false;
    if (
      query &&
      !(
        r.numero.toLowerCase().includes(query) ||
        r.parte.toLowerCase().includes(query) ||
        r.comarca.toLowerCase().includes(query)
      )
    )
      return false;
    return true;
  });
}

export function deriveKpis(filtered: ProcessRecord[], today: Date) {
  const ativos = filtered.filter((r) => r.status !== 'Encerrado');
  const kpiContingencia = fmt0(filtered.reduce((a, r) => a + r.valorProv, 0));
  const kpiPrazos7 = filtered.filter((r) => r.prazo && dUntil(r.prazo, today) >= 0 && dUntil(r.prazo, today) <= 7).length;
  const kpiTutelas = filtered.filter((r) => r.tutela === 'Pendente de cumprimento').length;
  const kpiPagAtraso = filtered.filter((r) => r.pagamento === 'Em atraso').length;

  const rc: Record<Risco, number> = { Provável: 0, Possível: 0, Remota: 0 };
  ativos.forEach((r) => rc[r.risco]++);
  const rtot = ativos.length || 1;
  const pctStr = (n: number) => Math.round((n / rtot) * 100) + '%';

  return {
    kpiAtivos: ativos.length,
    kpiContingencia,
    kpiPrazos7,
    kpiTutelas,
    kpiPagAtraso,
    rd: { provavelPct: pctStr(rc.Provável), possivelPct: pctStr(rc.Possível), remotaPct: pctStr(rc.Remota) },
  };
}

const TIPO_COLORS = { Judicial: '#0055FF', PROCON: '#7B93C7', Sinistro: '#001133' } as const;

export function deriveVisaoGeral(filtered: ProcessRecord[]) {
  const tipoCounts = { Judicial: 0, PROCON: 0, Sinistro: 0 };
  filtered.forEach((r) => tipoCounts[r.tipo]++);
  const tTot = filtered.length || 1;
  const tipoLegend = (Object.keys(tipoCounts) as Array<keyof typeof tipoCounts>).map((k) => ({
    label: k,
    value: tipoCounts[k],
    color: TIPO_COLORS[k],
    pct: Math.round((tipoCounts[k] / tTot) * 100) + '%',
  }));
  const donutSegs = tipoLegend.map((t) => ({ value: t.value, color: t.color }));

  const ufCount: Record<string, number> = {};
  filtered.forEach((r) => (ufCount[r.uf] = (ufCount[r.uf] || 0) + 1));
  const ufArr = Object.keys(ufCount)
    .map((k) => ({ label: k, value: ufCount[k] }))
    .sort((a, b) => b.value - a.value);
  const ufMax = Math.max(...ufArr.map((x) => x.value), 1);
  const ufBars = ufArr.map((x) => ({ ...x, pct: Math.round((x.value / ufMax) * 100) + '%' }));

  const escColors = { Viseu: '#0055FF', CGV: '#001133', Interno: '#A3ADC2' } as const;
  const escGroup: Record<string, { n: number; v: number }> = {};
  filtered.forEach((r) => {
    escGroup[r.escritorio] = escGroup[r.escritorio] || { n: 0, v: 0 };
    escGroup[r.escritorio].n++;
    escGroup[r.escritorio].v += r.valorProv;
  });
  const escMax = Math.max(...Object.values(escGroup).map((x) => x.n), 1);
  const escritorioBars = (['Viseu', 'CGV', 'Interno'] as const)
    .filter((k) => escGroup[k])
    .map((k) => ({
      label: k,
      value: escGroup[k].n,
      pct: Math.round((escGroup[k].n / escMax) * 100) + '%',
      color: escColors[k],
      valor: fmt0(escGroup[k].v),
    }));

  return { tipoLegend, donutSegs, ufBars, escritorioBars };
}

export function deriveRisco(filtered: ProcessRecord[]) {
  const provByRisco: Record<Risco, number> = { Provável: 0, Possível: 0, Remota: 0 };
  const nByRisco: Record<Risco, number> = { Provável: 0, Possível: 0, Remota: 0 };
  filtered.forEach((r) => {
    provByRisco[r.risco] += r.valorProv;
    nByRisco[r.risco]++;
  });
  const provMax = Math.max(...Object.values(provByRisco), 1);
  const riscoProvBars = (['Provável', 'Possível', 'Remota'] as const).map((k) => ({
    label: k,
    valorStr: fmt0(provByRisco[k]),
    pct: Math.round((provByRisco[k] / provMax) * 100) + '%',
    color: RISCO_META[k].c,
    n: nByRisco[k],
  }));
  return { riscoProvBars };
}

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export function deriveMonths(filtered: ProcessRecord[], today: Date) {
  const months: Array<{ key: string; label: string; causa: number; prov: number }> = [];
  const mIdx: Record<string, number> = {};
  for (let k = 11; k >= 0; k--) {
    const d = new Date(today.getFullYear(), today.getMonth() - k, 1);
    const key = d.getFullYear() + '-' + d.getMonth();
    mIdx[key] = months.length;
    months.push({ key, label: MESES[d.getMonth()] + '/' + String(d.getFullYear()).slice(2), causa: 0, prov: 0 });
  }
  filtered.forEach((r) => {
    const key = r.dataDist.getFullYear() + '-' + r.dataDist.getMonth();
    if (key in mIdx) {
      months[mIdx[key]].causa += r.valorCausa;
      months[mIdx[key]].prov += r.valorProv;
    }
  });
  return months;
}

const SEG_COLORS = { Kakau: '#0055FF', Generali: '#001133' } as const;

const REG_META = {
  'Em análise': { bg: '#CCDDFF', fg: '#001133', desc: 'Regulação em andamento' },
  'Negativa enviada': { bg: '#E0E4EB', fg: '#3E485C', desc: 'Recusa de cobertura comunicada' },
  'Resolução notificada': { bg: '#0055FF', fg: '#fff', desc: 'Resolução contratual notificada' },
  'Prazo em risco': { bg: '#FECACA', fg: '#7F1D1D', desc: 'Próximo do limite legal' },
} as const;

export function deriveSinistros(filtered: ProcessRecord[]) {
  const sinistros = filtered.filter((r) => r.tipo === 'Sinistro');
  const segGroup: Record<string, { n: number; v: number }> = {};
  sinistros.forEach((r) => {
    if (r.seguradora === 'N/A') return;
    segGroup[r.seguradora] = segGroup[r.seguradora] || { n: 0, v: 0 };
    segGroup[r.seguradora].n++;
    segGroup[r.seguradora].v += r.valorProv;
  });
  const segStats = (['Kakau', 'Generali'] as const)
    .filter((k) => segGroup[k])
    .map((k) => ({ nome: k, casos: segGroup[k].n, valorStr: fmt0(segGroup[k].v), color: SEG_COLORS[k] }));
  const sinistroDonutSegs = segStats.map((x) => ({ value: x.casos, color: x.color }));

  const regCount: Record<string, number> = {};
  sinistros.forEach((r) => {
    if (r.statusRegulacao) regCount[r.statusRegulacao] = (regCount[r.statusRegulacao] || 0) + 1;
  });
  const regStats = (Object.keys(REG_META) as Array<keyof typeof REG_META>).map((k) => ({
    label: k,
    n: regCount[k] || 0,
    bg: REG_META[k].bg,
    fg: REG_META[k].fg,
    desc: REG_META[k].desc,
  }));
  const prazosRiscoCount = regCount['Prazo em risco'] || 0;

  return { sinistrosCount: sinistros.length, segStats, sinistroDonutSegs, regStats, prazosRiscoCount };
}

const PC_STATUS = {
  'Dentro do prazo': { bg: '#ECFDF5', fg: '#065F46' },
  Vencido: { bg: '#FEF2F2', fg: '#B1181B' },
  Respondido: { bg: '#EEF2FF', fg: '#3730A3' },
} as const;

export function deriveProcon(filtered: ProcessRecord[]) {
  const procon = filtered.filter((r) => r.tipo === 'PROCON');
  const pcCount: Record<string, { n: number; portal: boolean }> = {};
  procon.forEach((r) => {
    pcCount[r.uf] = pcCount[r.uf] || { n: 0, portal: r.portal };
    pcCount[r.uf].n++;
  });
  const pcArr = Object.keys(pcCount)
    .map((k) => ({ uf: k, n: pcCount[k].n, portal: pcCount[k].portal }))
    .sort((a, b) => b.n - a.n);
  const pcMax = Math.max(...pcArr.map((x) => x.n), 1);
  const proconEstados = pcArr.map((x) => ({
    uf: x.uf,
    n: x.n,
    pct: Math.round((x.n / pcMax) * 100) + '%',
    barColor: x.portal ? '#0055FF' : '#D97706',
    portalLabel: x.portal ? 'Portal registrado' : 'Sem portal',
    tagBg: x.portal ? '#CCDDFF' : '#FDE68A',
    tagFg: x.portal ? '#001133' : '#92400E',
  }));

  const pcSt: Record<string, number> = { 'Dentro do prazo': 0, Vencido: 0, Respondido: 0 };
  procon.forEach((r) => {
    if (r.proconStatus && pcSt[r.proconStatus] != null) pcSt[r.proconStatus]++;
  });
  const proconStatusStats = (Object.keys(pcSt) as Array<keyof typeof PC_STATUS>).map((k) => ({
    label: k,
    n: pcSt[k],
    bg: PC_STATUS[k].bg,
    fg: PC_STATUS[k].fg,
  }));

  const semPortalSet = [...new Set(procon.filter((r) => !r.portal).map((r) => r.uf))];
  const semPortalList = semPortalSet.length ? semPortalSet.join(', ') : 'nenhum estado no filtro atual';

  return { proconEstados, proconStatusStats, semPortalList };
}

export interface PrazoCritico {
  numero: string;
  parte: string;
  uf: string;
  escritorio: string;
  descr: string;
  alertLabel: string;
  alertBg: string;
  alertFg: string;
  alertIcon: string;
  prazoColor: string;
  prazoStr: string;
  prazoRel: string;
  rowBg: string;
  situacao: string;
}

export function derivePrazosCriticos(filtered: ProcessRecord[], today: Date): PrazoCritico[] {
  const isCrit = (r: ProcessRecord) =>
    (r.prazo != null && dUntil(r.prazo, today) <= 7) || r.tutela === 'Pendente de cumprimento' || r.pagamento === 'Em atraso';
  const critList = filtered.filter(isCrit).sort((a, b) => {
    const pa = a.prazo ? a.prazo.getTime() : Infinity;
    const pb = b.prazo ? b.prazo.getTime() : Infinity;
    return pa - pb;
  });

  return critList.map((r) => {
    const du = r.prazo ? dUntil(r.prazo, today) : null;
    let alert: string, alertBg: string, alertFg: string, alertIcon: string, prazoColor: string;
    if (du != null && du < 0) {
      alert = 'Prazo vencido'; alertBg = '#FECACA'; alertFg = '#7F1D1D'; alertIcon = 'fa-solid fa-circle-exclamation'; prazoColor = '#B1181B';
    } else if (du != null && du <= 7) {
      alert = 'Prazo esta semana'; alertBg = '#FDE68A'; alertFg = '#92400E'; alertIcon = 'fa-solid fa-hourglass-half'; prazoColor = '#B45309';
    } else if (r.tutela === 'Pendente de cumprimento') {
      alert = 'Tutela pendente'; alertBg = '#CCDDFF'; alertFg = '#001133'; alertIcon = 'fa-solid fa-gavel'; prazoColor = '#3E485C';
    } else {
      alert = 'Pagamento em atraso'; alertBg = '#FECACA'; alertFg = '#7F1D1D'; alertIcon = 'fa-solid fa-money-bill-transfer'; prazoColor = '#B1181B';
    }
    const rowBg = alert === 'Prazo vencido' || alert === 'Pagamento em atraso' ? '#FFF5F5' : alert === 'Prazo esta semana' ? '#FFFDF5' : '#fff';
    let prazoRel = '—';
    if (du != null) prazoRel = du < 0 ? `há ${Math.abs(du)} d` : du === 0 ? 'hoje' : `em ${du} d`;
    const sit: string[] = [];
    if (r.tutela === 'Pendente de cumprimento') sit.push('Tutela a cumprir');
    if (r.pagamento === 'Em atraso') sit.push('Cond. em atraso');
    return {
      numero: r.numero, parte: r.parte, uf: r.uf, escritorio: r.escritorio, descr: r.descr,
      alertLabel: alert, alertBg, alertFg, alertIcon, prazoColor,
      prazoStr: fmtDate(r.prazo), prazoRel, rowBg,
      situacao: sit.length ? sit.join(' · ') : '—',
    };
  });
}

export interface TableRow {
  numero: string; parte: string; uf: string; comarca: string; tipo: string; escritorio: string; seguradora: string;
  status: Status; risco: Risco; statusBg: string; statusFg: string; riscoBg: string; riscoFg: string;
  causaStr: string; provStr: string; prazoStr: string; prazoColor: string;
}

export function deriveTable(filtered: ProcessRecord[], sortKey: SortKey, sortDir: SortDir, today: Date): TableRow[] {
  const dir = sortDir === 'asc' ? 1 : -1;
  const val = (r: ProcessRecord): string | number => {
    switch (sortKey) {
      case 'numero': return r.numero;
      case 'parte': return r.parte;
      case 'uf': return r.uf + r.comarca;
      case 'tipo': return r.tipo;
      case 'escritorio': return r.escritorio;
      case 'seguradora': return r.seguradora;
      case 'status': return r.status;
      case 'risco': return RISCO_RANK[r.risco];
      case 'valorCausa': return r.valorCausa;
      case 'valorProv': return r.valorProv;
      case 'prazo': return r.prazo ? r.prazo.getTime() : Infinity;
      default: return 0;
    }
  };
  const sorted = [...filtered].sort((a, b) => {
    const va = val(a), vb = val(b);
    if (va < vb) return -dir;
    if (va > vb) return dir;
    return 0;
  });
  return sorted.map((r) => {
    const du = r.prazo ? dUntil(r.prazo, today) : null;
    const prazoColor = du == null ? '#A3ADC2' : du < 0 ? '#B1181B' : du <= 7 ? '#B45309' : '#3E485C';
    return {
      numero: r.numero, parte: r.parte, uf: r.uf, comarca: r.comarca, tipo: r.tipo, escritorio: r.escritorio,
      seguradora: r.seguradora, status: r.status, risco: r.risco,
      statusBg: STATUS_META[r.status].bg, statusFg: STATUS_META[r.status].fg,
      riscoBg: RISCO_META[r.risco].bg, riscoFg: RISCO_META[r.risco].fg,
      causaStr: fmt2(r.valorCausa), provStr: r.valorProv ? fmt2(r.valorProv) : '—',
      prazoStr: fmtDate(r.prazo), prazoColor,
    };
  });
}

export interface EscritorioStat {
  nome: string; inicial: string; color: string; casos: number; ativos: number; valorStr: string;
  tempoMedio: string; provMedia: string; provavelPct: string; possivelPct: string; remotaPct: string;
}

const ESC_COLORS = { Viseu: '#0055FF', CGV: '#001133', Interno: '#A3ADC2' } as const;

export function deriveEscritorios(filtered: ProcessRecord[], today: Date): EscritorioStat[] {
  return (['Viseu', 'CGV', 'Interno'] as const).map((nome) => {
    const list = filtered.filter((r) => r.escritorio === nome);
    const at = list.filter((r) => r.status !== 'Encerrado');
    const v = list.reduce((a, r) => a + r.valorProv, 0);
    const tempo = at.length ? Math.round(at.reduce((a, r) => a + dUntil(r.dataDist, today) * -1, 0) / at.length / 30) : 0;
    const rcE: Record<Risco, number> = { Provável: 0, Possível: 0, Remota: 0 };
    list.forEach((r) => rcE[r.risco]++);
    const et = list.length || 1;
    return {
      nome, inicial: nome === 'Interno' ? 'IN' : nome[0], color: ESC_COLORS[nome],
      casos: list.length, ativos: at.length, valorStr: fmt0(v), tempoMedio: tempo + ' meses',
      provMedia: fmt0(list.length ? v / list.length : 0),
      provavelPct: Math.round((rcE.Provável / et) * 100) + '%',
      possivelPct: Math.round((rcE.Possível / et) * 100) + '%',
      remotaPct: Math.round((rcE.Remota / et) * 100) + '%',
    };
  });
}
