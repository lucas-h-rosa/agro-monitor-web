import type { Metadata } from "next";
import { LineChart } from "@/components/charts";
import { Card, PageTitle, Stat } from "@/components/ui";
import { macro, macroSeries, national } from "@/lib/data";
import { formatDecimal, formatMonth, formatPercent, formatQuarter, formatUsd } from "@/lib/labels";
import { series as colors } from "@/lib/palette";
import type { MacroSeriesName } from "@/lib/types";

export const metadata: Metadata = { title: "Economia" };

const last = (name: MacroSeriesName) => macroSeries(name).at(-1);
const points = (name: MacroSeriesName, label: (iso: string) => string, take = 36) =>
  macroSeries(name).slice(-take).map((row) => ({ x: label(row.date), y: row.value }));

const indicatorLabel = { ipca: "Inflação (IPCA)", gdp: "PIB", selic: "Selic no fim do ano", usd: "Dólar no fim do ano" } as const;
const indicatorFormat = {
  ipca: (value: number) => `${formatDecimal(value)}%`,
  gdp: (value: number) => `${formatDecimal(value)}%`,
  selic: (value: number) => `${formatDecimal(value)}%`,
  usd: (value: number) => `R$ ${value.toFixed(2).replace(".", ",")}`,
} as const;

export default function EconomyPage() {
  const ipca12 = last("ipca_12m");
  const ipcaMonth = last("ipca_month");
  const jobless = last("unemployment");
  const gdp = last("gdp_yoy");
  const exports = last("exports");
  const imports = last("imports");
  const balance = exports && imports ? exports.value - imports.value : null;
  const years = [...new Set(macro.expectations.map((row) => row.year))].sort();
  const asOf = macro.expectations[0]?.as_of;
  const expected = (indicator: keyof typeof indicatorLabel, year: number) =>
    macro.expectations.find((row) => row.indicator === indicator && row.year === year)?.median;

  return (
    <>
      <PageTitle
        title="Economia do Brasil"
        description="Inflação, juros, emprego, atividade e comércio exterior, direto do Banco Central, do IBGE e do Ministério do Desenvolvimento. O agro pesa em quase todos eles."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Inflação em 12 meses"
          value={ipca12 ? `${formatDecimal(ipca12.value)}%` : "sem dado"}
          hint={ipcaMonth ? `IPCA de ${formatMonth(ipcaMonth.date)}: ${formatPercent(ipcaMonth.value)}. Meta: 3% ±1,5` : undefined}
          tone={ipca12 && ipca12.value > 4.5 ? "up" : undefined}
        />
        <Stat label="Meta Selic" value={`${national.selic.value.toFixed(2).replace(".", ",")}%`} hint="Ao ano, definida pelo Copom" />
        <Stat label="Desemprego" value={jobless ? `${formatDecimal(jobless.value)}%` : "sem dado"} hint={jobless ? `Trimestre móvel até ${formatMonth(jobless.date)} (PNAD)` : undefined} />
        <Stat
          label="Saldo comercial no mês"
          value={balance === null ? "sem dado" : formatUsd(balance)}
          hint={exports ? `Exportações de ${formatUsd(exports.value)} em ${formatMonth(exports.date)}` : undefined}
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Inflação em 12 meses" subtitle="IPCA acumulado, % (IBGE, via Banco Central)">
          <LineChart format={(value) => `${formatDecimal(value)}%`} series={[{ name: "IPCA 12m", color: colors.ochre, points: points("ipca_12m", formatMonth) }]} />
        </Card>
        <Card title="Desemprego" subtitle="Taxa de desocupação, % (PNAD Contínua)">
          <LineChart format={(value) => `${formatDecimal(value)}%`} series={[{ name: "Desemprego", color: colors.blue, points: points("unemployment", formatMonth) }]} />
        </Card>
        <Card title="Atividade econômica" subtitle="IBC-Br dessazonalizado, índice (Banco Central)">
          <LineChart format={(value) => formatDecimal(value)} series={[{ name: "IBC-Br", color: colors.moss, points: points("ibc_br", formatMonth) }]} />
        </Card>
        <Card title="PIB" subtitle={`Variação contra o mesmo trimestre do ano anterior, % (IBGE).${gdp ? ` Último: ${formatDecimal(gdp.value)}% em ${formatQuarter(gdp.date)}.` : ""}`}>
          <LineChart format={(value) => `${formatDecimal(value)}%`} series={[{ name: "PIB", color: colors.plum, points: points("gdp_yoy", formatQuarter, 16) }]} />
        </Card>
      </div>

      <Card title="Balança comercial" subtitle="Exportações e importações mensais, US$ FOB (Comex Stat, MDIC)" className="mt-8">
        <LineChart
          format={formatUsd}
          series={[
            { name: "Exportações", color: colors.moss, points: points("exports", formatMonth) },
            { name: "Importações", color: colors.ochre, points: points("imports", formatMonth) },
          ]}
        />
      </Card>

      {years.length > 0 && (
        <Card title="O que o mercado espera" subtitle={`Mediana do boletim Focus de ${asOf?.split("-").reverse().join("/")}`} className="mt-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2">Indicador</th>
                  {years.map((year) => (
                    <th key={year} className="py-2 text-right">
                      {year}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(Object.keys(indicatorLabel) as (keyof typeof indicatorLabel)[]).map((indicator) => (
                  <tr key={indicator} className="border-t border-line">
                    <td className="py-2">{indicatorLabel[indicator]}</td>
                    {years.map((year) => {
                      const value = expected(indicator, year);
                      return (
                        <td key={year} className="py-2 text-right font-mono">
                          {value === undefined ? "sem dado" : indicatorFormat[indicator](value)}
                        </td>
                      );
                    })}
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
