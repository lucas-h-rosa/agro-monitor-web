"use client";

import Link from "next/link";
import { useState } from "react";
import { formatCompact, metricLabel, metricUnit } from "@/lib/labels";
import type { MapData, Metric, StateRow } from "@/lib/types";

const metrics: Metric[] = ["soybean", "corn", "poultry", "swine", "cattle", "wheat", "beans"];

// Mistura linear entre o papel claro e o verde da marca; raiz quadrada realça os estados médios.
function shade(fraction: number) {
  const t = Math.sqrt(Math.max(0, Math.min(1, fraction)));
  const from = [226, 232, 214];
  const to = [31, 92, 58];
  return `rgb(${from.map((channel, index) => Math.round(channel + (to[index] - channel) * t)).join(",")})`;
}

export function BrazilMap({ states, map, latestYear }: { states: StateRow[]; map: MapData; latestYear: { herd: number; crop: number } }) {
  const [metric, setMetric] = useState<Metric>("soybean");
  const [hover, setHover] = useState<StateRow | null>(null);
  const max = Math.max(...states.map((state) => state[metric]), 1);
  const ranking = [...states].sort((a, b) => b[metric] - a[metric]).slice(0, 5);
  const year = metric in { poultry: 1, swine: 1, cattle: 1 } ? latestYear.herd : latestYear.crop;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <svg viewBox={`0 0 ${map.width} ${map.height}`} className="w-full" role="group" aria-label={`Mapa do Brasil por estado: ${metricLabel[metric]}`}>
          {states.map((state) => (
            <Link key={state.uf} href={`/estados/${state.uf}/`} aria-label={`${state.name}: ${formatCompact(state[metric])} ${metricUnit(metric)}`}>
              <path
                d={map.paths[String(state.id)]}
                fill={shade(state[metric] / max)}
                stroke="var(--color-surface)"
                strokeWidth={hover?.uf === state.uf ? 2.5 : 1}
                onMouseEnter={() => setHover(state)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(state)}
                onBlur={() => setHover(null)}
                className="cursor-pointer transition-[stroke-width]"
              />
            </Link>
          ))}
        </svg>
      </div>
      <div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Indicador do mapa">
          {metrics.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMetric(item)}
              aria-pressed={metric === item}
              className={`rounded-sm border px-3 py-1.5 text-sm transition ${
                metric === item ? "border-brand bg-brand text-surface" : "border-line bg-surface text-muted hover:border-brand hover:text-fg"
              }`}
            >
              {metricLabel[item]}
            </button>
          ))}
        </div>
        <p className="mt-5 text-xs uppercase tracking-[0.12em] text-muted">
          {metricLabel[metric]} em {year} ({metricUnit(metric)})
        </p>
        <div className="mt-1 min-h-20" aria-live="polite">
          {hover ? (
            <>
              <p className="font-display text-3xl font-semibold leading-tight">{hover.name}</p>
              <p className="font-mono text-lg">{formatCompact(hover[metric])}</p>
              <p className="text-xs text-muted">Região {hover.region}</p>
            </>
          ) : (
            <p className="text-sm text-muted">Passe o mouse sobre um estado. Clique para abrir o painel dele.</p>
          )}
        </div>
        <ol className="mt-4 space-y-1.5 border-t border-line pt-3 text-sm">
          {ranking.map((state, index) => (
            <li key={state.uf} className="flex items-baseline justify-between gap-3">
              <Link href={`/estados/${state.uf}/`} className="hover:text-brand">
                <span className="mr-2 font-mono text-xs text-muted">{index + 1}</span>
                {state.name}
              </Link>
              <span className="font-mono text-xs">{formatCompact(state[metric])}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
