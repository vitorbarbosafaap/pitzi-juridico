import type { ReactNode } from 'react';
import { fmtK } from '../../utils/format';

interface Month {
  label: string;
  causa: number;
  prov: number;
}

export function GroupedBars({ months }: { months: Month[] }) {
  const w = 900, h = 210, pl = 50, pr = 14, pt = 14, pb = 28;
  const max = Math.max(...months.flatMap((m) => [m.causa, m.prov]), 1);
  const iw = w - pl - pr, ih = h - pt - pb, n = months.length, slot = iw / n, bw = Math.min(16, slot / 2 - 3);
  const y = (v: number) => pt + ih - (v / max) * ih;

  const bars: ReactNode[] = [];
  months.forEach((m, i) => {
    const cx = pl + slot * i + slot / 2;
    bars.push(<rect key={'c' + i} x={cx - bw - 1} y={y(m.causa)} width={bw} height={pt + ih - y(m.causa)} fill="#B7CFFF" rx={1} />);
    bars.push(<rect key={'p' + i} x={cx + 1} y={y(m.prov)} width={bw} height={pt + ih - y(m.prov)} fill="#0055FF" rx={1} />);
    bars.push(
      <text key={'l' + i} x={cx} y={h - 8} textAnchor="middle" fontSize={9} fill="#667799" fontFamily="var(--font-product)">
        {m.label}
      </text>,
    );
  });

  return (
    <svg width="100%" viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }}>
      {[0, 0.5, 1].map((g, i) => {
        const yy = pt + ih - g * ih;
        return (
          <g key={i}>
            <line x1={pl} x2={w - pr} y1={yy} y2={yy} stroke="#EEF1F6" />
            <text x={pl - 6} y={yy + 3} textAnchor="end" fontSize={9} fill="#A3ADC2" fontFamily="var(--font-product)">
              {fmtK(max * g)}
            </text>
          </g>
        );
      })}
      {bars}
    </svg>
  );
}
