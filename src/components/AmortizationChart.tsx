import type { AmortizationPoint } from '../utils/loanMath';
import { formatINR } from '../utils/loanMath';

interface AmortizationChartProps {
  baseline: AmortizationPoint[];
  accelerated: AmortizationPoint[];
  baselineLabel?: string;
  acceleratedLabel?: string;
}

export function AmortizationChart({
  baseline,
  accelerated,
  baselineLabel = 'Current EMI plan',
  acceleratedLabel = 'With extra payment',
}: AmortizationChartProps) {
  const width = 680;
  const height = 260;
  const padLeft = 72;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 38;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const maxMonth = Math.max(
    1,
    baseline[baseline.length - 1]?.month ?? 1,
    accelerated[accelerated.length - 1]?.month ?? 1
  );
  const maxBalance = Math.max(
    1,
    baseline[0]?.balance ?? 1,
    accelerated[0]?.balance ?? 1
  );

  const toX = (m: number) => padLeft + (m / maxMonth) * chartW;
  const toY = (b: number) => padTop + chartH - (b / maxBalance) * chartH;

  const makePath = (points: AmortizationPoint[]) =>
    points
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.month).toFixed(1)} ${toY(p.balance).toFixed(1)}`)
      .join(' ');

  const areaPath = (points: AmortizationPoint[]) => {
    if (points.length === 0) return '';
    const line = makePath(points);
    const last = points[points.length - 1];
    return `${line} L ${toX(last.month).toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${toX(points[0].month).toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`;
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(maxMonth * t));

  const formatShortINR = (val: number) => {
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(1)}Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
    if (val >= 1000) return `₹${Math.round(val / 1000)}k`;
    return formatINR(val);
  };

  return (
    <div className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3 text-xs text-[#475569]">
        <div className="flex items-center gap-5">
          <span className="inline-flex items-center gap-2 whitespace-nowrap">
            <span className="inline-block w-3.5 h-0.5 bg-[#64748B]" aria-hidden="true" />
            {baselineLabel}
          </span>
          <span className="inline-flex items-center gap-2 whitespace-nowrap font-medium text-[#0F1D21]">
            <span className="inline-block w-3.5 h-0.5 bg-[#0D7A5F]" aria-hidden="true" />
            {acceleratedLabel}
          </span>
        </div>
        <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
          Balance projection (INR)
        </span>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[320px] block"
          role="img"
          aria-label="Loan balance reduction comparison chart"
        >
          {yTicks.map((t) => {
            const val = maxBalance * t;
            const y = toY(val);
            return (
              <g key={t}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1"
                  strokeDasharray={t === 0 ? undefined : '3 3'}
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#64748B"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {formatShortINR(val)}
                </text>
              </g>
            );
          })}

          {xTicks.map((m, idx) => {
            const x = toX(m);
            const label = m === 0 ? 'Now' : `${Math.round(m / 12 * 10) / 10}y`;
            return (
              <text
                key={`${m}-${idx}`}
                x={x}
                y={height - 12}
                textAnchor="middle"
                fill="#64748B"
                fontSize="11"
                fontFamily="JetBrains Mono, monospace"
              >
                {label}
              </text>
            );
          })}

          <path d={areaPath(accelerated)} fill="#0D7A5F" fillOpacity="0.09" />
          <path
            d={makePath(baseline)}
            fill="none"
            stroke="#64748B"
            strokeWidth="2"
            strokeDasharray="5 4"
            strokeLinejoin="round"
          />
          <path
            d={makePath(accelerated)}
            fill="none"
            stroke="#0D7A5F"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
