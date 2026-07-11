interface Segment {
  value: number;
  color: string;
}

interface DonutProps {
  segs: Segment[];
  size?: number;
  thick?: number;
  centerTop?: number | string;
  centerSub?: string;
}

export function Donut({ segs, size = 150, thick = 26, centerTop, centerSub = 'total' }: DonutProps) {
  const r = (size - thick) / 2;
  const c = size / 2;
  const circ = 2 * Math.PI * r;
  const total = segs.reduce((s, x) => s + x.value, 0) || 1;
  let off = 0;
  const arcs = segs
    .filter((s) => s.value > 0)
    .map((s, i) => {
      const len = (s.value / total) * circ;
      const el = (
        <circle
          key={i}
          cx={c}
          cy={c}
          r={r}
          fill="none"
          stroke={s.color}
          strokeWidth={thick}
          strokeDasharray={`${len} ${circ - len}`}
          strokeDashoffset={-off}
          transform={`rotate(-90 ${c} ${c})`}
        />
      );
      off += len;
      return el;
    });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block' }}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#EEF1F6" strokeWidth={thick} />
      {arcs}
      <text
        x={c}
        y={c - 1}
        textAnchor="middle"
        fontFamily="var(--font-product)"
        fontWeight={900}
        fontSize={27}
        fill="#001133"
      >
        {String(centerTop != null ? centerTop : Math.round(total))}
      </text>
      <text x={c} y={c + 18} textAnchor="middle" fontFamily="var(--font-product)" fontWeight={700} fontSize={11} fill="#667799">
        {centerSub}
      </text>
    </svg>
  );
}
