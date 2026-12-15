import type { Metadata } from "next";
import { ColumnChart, LineChart } from "@/components/charts";
import { Card, PageTitle } from "@/components/ui";
import { overview, weather } from "@/lib/data";
import { formatDecimal } from "@/lib/labels";

export const metadata: Metadata = { title: "Clima" };

export default function ClimatePage() {
  const cities = [...new Set(weather.map((row) => row.city))];
  const firstForecast = weather.find((row) => row.is_forecast === 1)?.date;

  return (
    <>
      <PageTitle
        title="Clima"
        description="Chuva e temperatura diárias nos últimos 30 dias e na previsão dos próximos 7, em seis cidades do Oeste. As colunas amarelas são previsão."
      />

      <Card title="Chuva acumulada" subtitle="Milímetros: últimos 30 dias e próximos 7">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="py-2">Cidade</th>
                <th className="py-2 text-right">Últimos 30 dias</th>
                <th className="py-2 text-right">Próximos 7 dias</th>
              </tr>
            </thead>
            <tbody>
              {overview.rainSummary.map((row) => (
                <tr key={row.city} className="border-t border-line">
                  <td className="py-2">{row.city}</td>
                  <td className="py-2 text-right font-mono">{formatDecimal(row.past)} mm</td>
                  <td className="py-2 text-right font-mono">{formatDecimal(row.forecast)} mm</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {cities.map((city) => {
          const rows = weather.filter((row) => row.city === city);
          return (
            <Card key={city} title={city}>
              <p className="mb-1 text-xs text-muted">Chuva diária (mm)</p>
              <ColumnChart points={rows.map((row) => ({ x: row.date, y: row.rain_mm }))} highlightFrom={firstForecast} />
              <p className="mb-1 mt-4 text-xs text-muted">Temperatura máxima e mínima (°C)</p>
              <LineChart
                height={150}
                format={(value) => `${Math.round(value)}°`}
                series={[
                  { name: "Máxima", color: "#fbbf24", points: rows.map((row) => ({ x: row.date.slice(5), y: row.temp_max })) },
                  { name: "Mínima", color: "#60a5fa", points: rows.map((row) => ({ x: row.date.slice(5), y: row.temp_min })) },
                ]}
              />
            </Card>
          );
        })}
      </div>
    </>
  );
}
