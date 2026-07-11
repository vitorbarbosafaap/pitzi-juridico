export function fmt0(v: number): string {
  return 'R$ ' + Math.round(v).toLocaleString('pt-BR');
}

export function fmt2(v: number): string {
  return v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function fmtK(v: number): string {
  v = Math.round(v);
  if (v >= 1e6) return (v / 1e6).toFixed(1).replace('.', ',') + ' mi';
  if (v >= 1e3) return Math.round(v / 1e3) + 'k';
  return String(v);
}

export function fmtDate(d: Date | null): string {
  return d ? d.toLocaleDateString('pt-BR') : '—';
}

export function dUntil(d: Date, today: Date): number {
  return Math.round((d.getTime() - today.getTime()) / 86400000);
}
