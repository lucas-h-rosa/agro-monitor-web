"use client";

import { useState } from "react";
import { ColumnChart, LineChart } from "@/components/charts";
import { Card } from "@/components/ui";
import { formatDecimal } from "@/lib/labels";
import { series } from "@/lib/palette";
import type { RainRow, WeatherDay } from "@/lib/types";

export function WeatherExplorer({ days, summary }: { days: WeatherDay[]; summary: RainRow[] }) {
  const [city, setCity] = useState("Chapecó");
  const rows = days.filter((day) => day.city === city);
  const firstForecast = rows.find((row) => row.is_forecast === 1)?.date;
  const rain = summary.find((row) => row.city === city);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1.4fr_1fr]">
      <Card title={city} subtitle="Chuva diária (mm) e temperatura (°C). Colunas ocre são previsão.">
        <label htmlFor="city" className="sr-only">
          Cidade
        </label>
        <select id="city" value={city} onChange={(event) => setCity(event.target.value)} className="mb-4 rounded-sm border border-line bg-surface px-3 py-2 text-sm">
          {summary.map((row) => (
            <option key={row.city} value={row.city}>
              {row.city} ({row.uf})
            </option>
          ))}
        </select>
        <p className="mb-1 text-xs text-muted">
          Chuva diária: {formatDecimal(rain?.past ?? 0)} mm nos últimos 30 dias, {formatDecimal(rain?.forecast ?? 0)} mm previstos
        </p>
        <ColumnChart points={rows.map((row) => ({ x: row.date, y: row.rain_mm }))} highlightFrom={firstForecast} />
        <p className="mb-1 mt-5 text-xs text-muted">Temperatura máxima e mínima</p>
        <LineChart
          height={160}
          format={(value) => `${Math.round(value)}°`}
          series={[
            { name: "Máxima", color: series.ochre, points: rows.map((row) => ({ x: row.date.slice(5), y: row.temp_max })) },
            { name: "Mínima", color: series.blue, points: rows.map((row) => ({ x: row.date.slice(5), y: row.temp_min })) },
          ]}
        />
      </Card>
      <Card title="Chuva acumulada" subtitle="Últimos 30 dias, em mm. Clique para ver a cidade.">
        <ul className="max-h-[34rem] overflow-y-auto text-sm">
          {[...summary]
            .sort((a, b) => b.past - a.past)
            .map((row) => (
              <li key={row.city}>
                <button
                  type="button"
                  onClick={() => setCity(row.city)}
                  className={`flex w-full items-baseline justify-between gap-3 border-t border-line px-1 py-1.5 text-left hover:text-brand ${row.city === city ? "font-semibold text-brand" : ""}`}
                >
                  <span>
                    {row.city} <span className="text-xs text-muted">{row.uf}</span>
                  </span>
                  <span className="font-mono text-xs">{formatDecimal(row.past)}</span>
                </button>
              </li>
            ))}
        </ul>
      </Card>
    </div>
  );
}
