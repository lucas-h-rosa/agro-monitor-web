import type { Metadata } from "next";
import { LineChart } from "@/components/charts";
import { Card, PageTitle, Stat } from "@/components/ui";
import { macroSeries, market, national } from "@/lib/data";
import { formatCompact, formatDate, formatDecimal, formatPercent } from "@/lib/labels";
import { series as colors } from "@/lib/palette";

export const metadata: Metadata = { title: "Mercado" };

export default function MarketPage() {
  const usd = market.filter((row) => row.series === "usd");
  const selic = market.filter((row) => row.series === "selic");
  const percent2 = (value: number) => `${value.toFixed(2).replace(".", ",")}%`;
  const reais = (value: number) => `R$ ${value.toFixed(2).replace(".", ",")}`;

  // Soja e dólar por ano: safra nacional (IBGE) contra a média anual do dólar (Banco Central).
  const monthly = macroSeries("usd_month");
  const crossing = national.cropByYear
    .filter((row) => row.product === "soybean")
    .map((row) => {
      const rates = monthly.filter((point) => point.date.startsWith(String(row.year)));
      return { year: row.year, tons: row.tons, usd: rates.length ? rates.reduce((sum, point) => sum + point.value, 0) / rates.length : null };
    })
    .filter((row): row is { year: number; tons: number; usd: number } => row.usd !== null);
  const change = (current: number, previous?: number) => (previous ? formatPercent(((current - previous) / previous) * 100) : "-");

  return (
    <>
      <PageTitle
        title="Mercado"
        description="Dólar e juros pesam no custo de insumos e nas exportações do agro. Séries do último ano, do Banco Central."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Dólar (venda)" value={reais(national.usd.value)} hint={`${formatPercent(national.usd.change30d)} em 30 dias, ${formatDate(national.usd.date)}`} />
        <Stat label="Selic meta" value={`${percent2(national.selic.value)} a.a.`} hint={`Vigente em ${formatDate(national.selic.date)}`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Dólar comercial (venda)" subtitle="Série 1 do SGS, diária">
          <LineChart
            format={reais}
            series={[{ name: "Dólar", color: "#1f5c3a", points: usd.map((row) => ({ x: formatDate(row.date), y: row.value })) }]}
          />
        </Card>
        <Card title="Meta Selic" subtitle="Série 432 do SGS, % ao ano">
          <LineChart
            format={percent2}
            series={[{ name: "Selic", color: "#b4730f", points: selic.map((row) => ({ x: formatDate(row.date), y: row.value })) }]}
          />
        </Card>
      </div>

      {crossing.length > 1 && (
        <Card
          title="Soja e dólar, ano a ano"
          subtitle="Safra nacional de soja (IBGE) e média anual do dólar (Banco Central). O dólar mais alto costuma aumentar a receita em reais da soja exportada."
          className="mt-8"
        >
          <div className="grid gap-6 lg:grid-cols-2">
            <div>
              <p className="mb-1 text-xs text-muted">Safra de soja (toneladas)</p>
              <LineChart format={formatCompact} height={150} series={[{ name: "Soja", color: colors.moss, points: crossing.map((row) => ({ x: String(row.year), y: row.tons })) }]} />
            </div>
            <div>
              <p className="mb-1 text-xs text-muted">Dólar médio do ano (R$)</p>
              <LineChart format={reais} height={150} series={[{ name: "Dólar", color: colors.ochre, points: crossing.map((row) => ({ x: String(row.year), y: row.usd })) }]} />
            </div>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2">Ano</th>
                  <th className="py-2 text-right">Soja (t)</th>
                  <th className="py-2 text-right">Variação</th>
                  <th className="py-2 text-right">Dólar médio</th>
                  <th className="py-2 text-right">Variação</th>
                </tr>
              </thead>
              <tbody>
                {crossing.map((row, index) => (
                  <tr key={row.year} className="border-t border-line">
                    <td className="py-2">{row.year}</td>
                    <td className="py-2 text-right font-mono">{formatCompact(row.tons)}</td>
                    <td className="py-2 text-right font-mono">{change(row.tons, crossing[index - 1]?.tons)}</td>
                    <td className="py-2 text-right font-mono">{reais(row.usd)}</td>
                    <td className="py-2 text-right font-mono">{change(row.usd, crossing[index - 1]?.usd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </>
  );
}
