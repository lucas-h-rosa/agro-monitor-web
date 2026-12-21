"use client";

import Link from "next/link";
import { useState } from "react";
import { formatCompact, formatRatio, metricLabel, metricUnit, perCapitaLabel } from "@/lib/labels";
import type { MapData, Metric, StateRow } from "@/lib/types";

const metrics: Metric[] = ["soybean", "corn", "poultry", "swine", "cattle", "wheat", "beans"];
const perCapitaKeys = ["poultry_pc", "swine_pc", "cattle_pc"] as const;
type Key = Metric | (typeof perCapitaKeys)[number];
const isPerCapita = (key: Key) => key.endsWith("_pc");
const labelOf = (key: Key) => (isPerCapita(key) ? perCapitaLabel[key] : metricLabel[key as Metric]);

// Valor do estado para o indicador; por habitante divide o rebanho pela população.
function valueOf(state: StateRow, key: Key) {
  if (!isPerCapita(key)) return state[key as Metric];
  return state.population ? state[key.slice(0, -3) as Metric] / state.population : 0;
}
const formatValue = (value: number, key: Key) => (isPerCapita(key) ? formatRatio(value) : formatCompact(value));

// Mistura linear entre o papel claro e o verde da marca; raiz quadrada realça os estados médios.
function shade(fraction: number) {
  const t = Math.sqrt(Math.max(0, Math.min(1, fraction)));
  const from = [226, 232, 214];
  const to = [31, 92, 58];
  return `rgb(${from.map((channel, index) => Math.round(channel + (to[index] - channel) * t)).join(",")})`;
}

export function BrazilMap({ states, map, latestYear }: { states: StateRow[]; map: MapData; latestYear: { herd: number; crop: number } }) {
  const [metric, setMetric] = useState<Key>("soybean");
  const [hover, setHover] = useState<StateRow | null>(null);
  const max = Math.max(...states.map((state) => valueOf(state, metric)), 1e-9);
  const ranking = [...states].sort((a, b) => valueOf(b, metric) - valueOf(a, metric)).slice(0, 5);
  const year = ["poultry", "swine", "cattle"].includes(metric.replace("_pc", "")) ? latestYear.herd : latestYear.crop;

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
      <div>
        <svg viewBox={`0 0 ${map.width} ${map.height}`} className="w-full" role="group" aria-label={`Mapa do Brasil por estado: ${labelOf(metric)}`}>
          {/* O estado sob o mouse vai para o fim da lista: no SVG, quem vem depois fica por cima do contorno dos vizinhos. */}
          {[...states].sort((a, b) => Number(a.uf === hover?.uf) - Number(b.uf === hover?.uf)).map((state) => {
            const active = hover?.uf === state.uf;
            return (
              <Link key={state.uf} href={`/estados/${state.uf}/`} aria-label={`${state.name}: ${formatValue(valueOf(state, metric), metric)}`}>
                <path
                  d={map.paths[String(state.id)]}
                  fill={active ? "var(--color-accent)" : shade(valueOf(state, metric) / max)}
                  stroke={active ? "var(--color-fg)" : "var(--color-surface)"}
                  strokeWidth={active ? 2.5 : 1}
                  strokeLinejoin="round"
                  opacity={hover && !active ? 0.5 : 1}
                  style={active ? { filter: "drop-shadow(0 3px 5px rgba(23,35,27,0.35))" } : undefined}
                  onMouseEnter={() => setHover(state)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(state)}
                  onBlur={() => setHover(null)}
                  className="cursor-pointer transition-[opacity,fill] duration-150"
                />
              </Link>
            );
          })}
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
          {perCapitaKeys.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setMetric(item)}
              aria-pressed={metric === item}
              className={`rounded-sm border px-3 py-1.5 text-sm transition ${
                metric === item ? "border-brand bg-brand text-surface" : "border-dashed border-line bg-surface text-muted hover:border-brand hover:text-fg"
              }`}
            >
              {perCapitaLabel[item].replace(" por habitante", "/hab.")}
            </button>
          ))}
        </div>
        <p className="mt-5 text-xs uppercase tracking-[0.12em] text-muted">
          {labelOf(metric)} em {year}{isPerCapita(metric) ? "" : ` (${metricUnit(metric as Metric)})`}
        </p>
        <div className="mt-1 min-h-20" aria-live="polite">
          {hover ? (
            <>
              <p className="font-display text-3xl font-semibold leading-tight">{hover.name}</p>
              <p className="font-mono text-lg">{formatValue(valueOf(hover, metric), metric)}</p>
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
              <span className="font-mono text-xs">{formatValue(valueOf(state, metric), metric)}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
