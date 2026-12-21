"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatNumber, formatRatio, metricLabel, metricUnit, perCapitaLabel } from "@/lib/labels";
import type { IndexRow, Metric } from "@/lib/types";

// Ordem das colunas do índice: aves, suínos, bovinos, soja, milho, trigo, feijão.
const metrics: Metric[] = ["poultry", "swine", "cattle", "soybean", "corn", "wheat", "beans"];
// Indicadores por habitante: espécie + "_pc". A população fica na coluna 10 do índice.
const perCapitaKeys = ["poultry_pc", "swine_pc", "cattle_pc"] as const;
type PerCapita = (typeof perCapitaKeys)[number];
const POPULATION_COLUMN = 10;
// Municípios muito pequenos distorcem a razão (uma granja num povoado de 300 pessoas).
const MIN_POPULATION = 5000;
const PAGE = 100;
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function MunicipalityTable({ uf, year }: { uf?: string; year: { herd: number; crop: number } }) {
  const [rows, setRows] = useState<IndexRow[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [metric, setMetric] = useState<Metric | PerCapita>("soybean");
  const [query, setQuery] = useState("");
  const [stateFilter, setStateFilter] = useState(uf ?? "");
  const [limit, setLimit] = useState(PAGE);

  useEffect(() => {
    fetch(`${basePath}/data/index.json`)
      .then((response) => (response.ok ? (response.json() as Promise<IndexRow[]>) : Promise.reject(new Error("falha"))))
      .then(setRows)
      .catch(() => setFailed(true));
  }, []);

  const perCapita = metric.endsWith("_pc");
  const column = 3 + metrics.indexOf((perCapita ? metric.slice(0, -3) : metric) as Metric);
  const valueOf = (row: IndexRow): number | null => {
    const raw = row[column] as number | null;
    if (!perCapita) return raw;
    const population = row[POPULATION_COLUMN] as number | null;
    return raw === null || !population || population < MIN_POPULATION ? null : raw / population;
  };
  const ufs = useMemo(() => [...new Set((rows ?? []).map((row) => row[2]))].sort(), [rows]);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return (rows ?? [])
      .filter((row) => (!stateFilter || row[2] === stateFilter) && (!term || row[1].toLowerCase().includes(term)))
      .sort((a, b) => (valueOf(b) ?? -1) - (valueOf(a) ?? -1));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, query, stateFilter, column, perCapita]);

  if (failed) return <p className="text-sm text-muted">Não foi possível carregar os municípios. Recarregue a página.</p>;
  if (!rows) return <p className="text-sm text-muted">Carregando municípios...</p>;

  const shown = filtered.slice(0, limit);
  const field = "rounded-sm border border-line bg-surface px-3 py-2 text-sm";

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="search">
          Buscar município
        </label>
        <input id="search" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(PAGE); }} placeholder="Buscar município" className={`min-w-56 ${field}`} />
        {!uf && (
          <>
            <label className="sr-only" htmlFor="state-filter">
              Estado
            </label>
            <select id="state-filter" value={stateFilter} onChange={(event) => { setStateFilter(event.target.value); setLimit(PAGE); }} className={field}>
              <option value="">Todos os estados</option>
              {ufs.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </>
        )}
        <label className="sr-only" htmlFor="metric">
          Indicador
        </label>
        <select id="metric" value={metric} onChange={(event) => setMetric(event.target.value as Metric | PerCapita)} className={field}>
          {metrics.map((item) => (
            <option key={item} value={item}>
              {metricLabel[item]}
            </option>
          ))}
          {perCapitaKeys.map((item) => (
            <option key={item} value={item}>
              {perCapitaLabel[item]}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto border-y-2 border-fg">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Município</th>
              <th className="px-4 py-3">UF</th>
              <th className="px-4 py-3 text-right">
                {perCapita
                  ? `${perCapitaLabel[metric]} (${year.herd}, cidades com 5 mil habitantes ou mais)`
                  : `${metricLabel[metric as Metric]} (${metricUnit(metric as Metric)}, ${metricUnit(metric as Metric) === "cabeças" ? year.herd : year.crop})`}
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row, index) => (
              <tr key={row[0]} className="border-t border-line">
                <td className="px-4 py-2 font-mono text-xs text-muted">{index + 1}</td>
                <td className="px-4 py-2">
                  <Link href={`/municipio/?id=${row[0]}`} className="hover:text-brand">
                    {row[1]}
                  </Link>
                </td>
                <td className="px-4 py-2 text-muted">{row[2]}</td>
                <td className="px-4 py-2 text-right font-mono">{valueOf(row) === null ? "sem dado" : perCapita ? formatRatio(valueOf(row) as number) : formatNumber(valueOf(row) as number)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 flex flex-wrap items-center gap-4 text-xs text-muted">
        <span>
          Mostrando {shown.length.toLocaleString("pt-BR")} de {filtered.length.toLocaleString("pt-BR")} municípios
        </span>
        {filtered.length > limit && (
          <button type="button" onClick={() => setLimit(limit + PAGE)} className="rounded-sm border border-line bg-surface px-3 py-1.5 text-sm text-fg hover:border-brand">
            Mostrar mais
          </button>
        )}
      </p>
    </div>
  );
}
