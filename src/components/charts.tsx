import Link from "next/link";
import { formatCompact } from "@/lib/labels";

type Bar = { label: string; value: number; href?: string };

// Barras horizontais para rankings.
export function BarList({ items, unit = "", format = formatCompact }: { items: Bar[]; unit?: string; format?: (value: number) => string }) {
  const max = Math.max(...items.map((item) => item.value), 1);
  return (
    <ol className="space-y-2">
      {items.map((item) => (
        <li key={item.label} className="grid grid-cols-[8.5rem_1fr_auto] items-center gap-3 text-sm">
          {item.href ? (
            <Link href={item.href} className="truncate text-muted hover:text-brand">
              {item.label}
            </Link>
          ) : (
            <span className="truncate text-muted">{item.label}</span>
          )}
          <span className="h-2.5 overflow-hidden bg-line/70">
            <span className="block h-full bg-brand" style={{ width: `${(item.value / max) * 100}%` }} />
          </span>
          <span className="font-mono text-xs text-fg">
            {format(item.value)}
            {unit}
          </span>
        </li>
      ))}
    </ol>
  );
}

type Series = { name: string; color: string; points: { x: string; y: number }[] };

// Gráfico de linhas em SVG puro, sem dependências.
export function LineChart({ series: input, height = 200, format = formatCompact }: { series: Series[]; height?: number; format?: (value: number) => string }) {
  // Estados sem a cultura (por exemplo, trigo no Norte) chegam com série vazia.
  const series = input.filter((item) => item.points.length > 0);
  if (series.length === 0) return <p className="text-sm text-muted">Sem dados para exibir.</p>;
  const width = 640;
  const all = series.flatMap((item) => item.points.map((point) => point.y));
  const min = Math.min(...all);
  const max = Math.max(...all);
  // Largura da margem esquerda acompanha o maior rótulo do eixo (ex.: "US$ 37,7 bi").
  const widest = Math.max(...[min, max].map((value) => format(value).length));
  const pad = { top: 12, right: 12, bottom: 24, left: Math.max(56, widest * 6.4 + 14) };
  const span = max - min || 1;
  const count = Math.max(...series.map((item) => item.points.length));
  const x = (index: number) => pad.left + (index / Math.max(count - 1, 1)) * (width - pad.left - pad.right);
  const y = (value: number) => pad.top + (1 - (value - min) / span) * (height - pad.top - pad.bottom);
  const ticks = [0, 0.5, 1].map((fraction) => min + span * fraction);
  const labels = series[0]?.points ?? [];

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label={series.map((item) => item.name).join(", ")}>
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.left} x2={width - pad.right} y1={y(tick)} y2={y(tick)} stroke="var(--color-line)" strokeDasharray="3 4" />
            <text x={pad.left - 8} y={y(tick) + 4} textAnchor="end" className="fill-muted" fontSize="11">
              {format(tick)}
            </text>
          </g>
        ))}
        {series.length === 1 && (
          <polygon
            fill={series[0].color}
            opacity="0.1"
            points={`${x(0)},${height - pad.bottom} ${series[0].points.map((point, index) => `${x(index)},${y(point.y)}`).join(" ")} ${x(series[0].points.length - 1)},${height - pad.bottom}`}
          />
        )}
        {series.map((item) => (
          <polyline
            key={item.name}
            fill="none"
            stroke={item.color}
            strokeWidth="2.2"
            strokeLinejoin="round"
            points={item.points.map((point, index) => `${x(index)},${y(point.y)}`).join(" ")}
          />
        ))}
        {series.map((item) => {
          const last = item.points.length - 1;
          return <circle key={item.name} cx={x(last)} cy={y(item.points[last].y)} r="3.5" fill={item.color} stroke="var(--color-surface)" strokeWidth="1.5" />;
        })}
        {labels.length > 0 && (
          <>
            <text x={pad.left} y={height - 6} fontSize="11" className="fill-muted">
              {labels[0].x}
            </text>
            <text x={width - pad.right} y={height - 6} textAnchor="end" fontSize="11" className="fill-muted">
              {labels[labels.length - 1].x}
            </text>
          </>
        )}
      </svg>
      {series.length > 1 && (
        <ul className="mt-2 flex flex-wrap gap-4 text-xs text-muted">
          {series.map((item) => (
            <li key={item.name} className="flex items-center gap-1.5">
              <span className="size-2 rounded-full" style={{ background: item.color }} />
              {item.name}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Colunas verticais, usadas para a chuva diária.
export function ColumnChart({ points, highlightFrom, height = 110 }: { points: { x: string; y: number }[]; highlightFrom?: string; height?: number }) {
  const max = Math.max(...points.map((point) => point.y), 1);
  const gap = 2;
  const width = 640;
  const barWidth = (width - gap * (points.length - 1)) / points.length;
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full" role="img" aria-label="Chuva diária em milímetros">
      {points.map((point, index) => {
        const barHeight = Math.max((point.y / max) * (height - 4), point.y > 0 ? 2 : 0);
        const forecast = highlightFrom ? point.x >= highlightFrom : false;
        return (
          <rect
            key={point.x}
            x={index * (barWidth + gap)}
            y={height - barHeight}
            width={barWidth}
            height={barHeight}
            rx="1.5"
            fill={forecast ? "var(--color-accent)" : "var(--color-brand)"}
          >
            <title>{`${point.x}: ${point.y} mm`}</title>
          </rect>
        );
      })}
    </svg>
  );
}
