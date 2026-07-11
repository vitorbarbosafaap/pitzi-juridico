import { fmtK } from '../../utils/format';

interface Point {
  label: string;
  value: number;
}

export function AreaChart({ pts }: { pts: Point[] }) {
  const w = 560, h = 190, pl = 48, pr = 14, pt = 14, pb = 28;
  const max = Math.max(...pts.map((p) => p.value), 1);
  const iw = w - pl - pr, ih = h - pt - pb;
  const x = (i: number) => pl + (pts.length <= 1 ? 0 : (i / (pts.length - 1)) * iw);
  const y = (v: number) => pt + ih - (v / max) * ih;
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p.value).toFixed(1)}`).join(' ');
  const area = `${line} L${x(pts.length - 1).toFixed(1)} ${pt + ih} L${x(0).toFixed(1)} ${pt + ih} Z`;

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
      <path d={area} fill="rgba(0,85,255,0.10)" />
      <path d={line} fill="none" stroke="#0055FF" strokeWidth={2.5} strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={x(i)} cy={y(p.value)} r={3} fill="#0055FF" />)}
      {pts.map((p, i) =>
        i % 2 === 0 ? (
          <text key={i} x={x(i)} y={h - 8} textAnchor="middle" fontSize={9} fill="#667799" fontFamily="var(--font-product)">
            {p.label}
          </text>
        ) : null,
      )}
    </svg>
  );
}
