"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatNumber, productLabel, speciesLabel } from "@/lib/labels";
import type { Municipality, Product, Species } from "@/lib/types";

type Metric = { key: string; label: string; unit: string; read: (item: Municipality, year: number) => number | null };

const metrics: Metric[] = [
  ...(["poultry", "swine", "cattle"] as Species[]).map((species) => ({
    key: species,
    label: speciesLabel[species],
    unit: "cabeças",
    read: (item: Municipality, year: number) => item.livestock.find((row) => row.species === species && row.year === year)?.heads ?? null,
  })),
  ...(["soybean", "corn", "wheat", "beans"] as Product[]).map((product) => ({
    key: product,
    label: productLabel[product],
    unit: "toneladas",
    read: (item: Municipality, year: number) => item.crops.find((row) => row.product === product && row.year === year)?.tons ?? null,
  })),
];

export function MunicipalityTable({ items, year }: { items: Municipality[]; year: number }) {
  const [metricKey, setMetricKey] = useState("poultry");
  const [query, setQuery] = useState("");
  const metric = metrics.find((item) => item.key === metricKey) ?? metrics[0];

  const rows = useMemo(() => {
    const term = query.trim().toLowerCase();
    return items
      .filter((item) => !term || item.name.toLowerCase().includes(term))
      .map((item) => ({ item, value: metric.read(item, year) }))
      .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  }, [items, metric, query, year]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="search">
          Buscar município
        </label>
        <input
          id="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar município"
          className="min-w-56 rounded-md border border-line bg-surface px-3 py-2 text-sm"
        />
        <label className="sr-only" htmlFor="metric">
          Indicador
        </label>
        <select
          id="metric"
          value={metricKey}
          onChange={(event) => setMetricKey(event.target.value)}
          className="rounded-md border border-line bg-surface px-3 py-2 text-sm"
        >
          {metrics.map((item) => (
            <option key={item.key} value={item.key}>
              {item.label}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full text-left text-sm">
          <thead className="bg-surface text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Município</th>
              <th className="px-4 py-3">Microrregião</th>
              <th className="px-4 py-3 text-right">
                {metric.label} ({metric.unit}, {year})
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ item, value }, index) => (
              <tr key={item.id} className="border-t border-line">
                <td className="px-4 py-2 font-mono text-xs text-muted">{index + 1}</td>
                <td className="px-4 py-2">
                  <Link href={`/municipios/${item.id}/`} className="hover:text-brand">
                    {item.name}
                  </Link>
                </td>
                <td className="px-4 py-2 text-muted">{item.microregion}</td>
                <td className="px-4 py-2 text-right font-mono">{value === null ? "sem dado" : formatNumber(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
