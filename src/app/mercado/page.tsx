import type { Metadata } from "next";
import { LineChart } from "@/components/charts";
import { Card, PageTitle, Stat } from "@/components/ui";
import { market, overview } from "@/lib/data";
import { formatDate, formatDecimal, formatPercent } from "@/lib/labels";

export const metadata: Metadata = { title: "Mercado" };

export default function MarketPage() {
  const usd = market.filter((row) => row.series === "usd");
  const selic = market.filter((row) => row.series === "selic");
  const reais = (value: number) => `R$ ${value.toFixed(2).replace(".", ",")}`;

  return (
    <>
      <PageTitle
        title="Mercado"
        description="Dólar e juros pesam no custo de insumos e nas exportações do agro. Séries do último ano, do Banco Central."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Stat label="Dólar (venda)" value={reais(overview.usd.value)} hint={`${formatPercent(overview.usd.change30d)} em 30 dias, ${formatDate(overview.usd.date)}`} />
        <Stat label="Selic meta" value={`${formatDecimal(overview.selic.value)}% a.a.`} hint={`Vigente em ${formatDate(overview.selic.date)}`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Dólar comercial (venda)" subtitle="Série 1 do SGS, diária">
          <LineChart
            format={reais}
            series={[{ name: "Dólar", color: "#4ade80", points: usd.map((row) => ({ x: formatDate(row.date), y: row.value })) }]}
          />
        </Card>
        <Card title="Meta Selic" subtitle="Série 432 do SGS, % ao ano">
          <LineChart
            format={(value) => `${formatDecimal(value)}%`}
            series={[{ name: "Selic", color: "#fbbf24", points: selic.map((row) => ({ x: formatDate(row.date), y: row.value })) }]}
          />
        </Card>
      </div>
    </>
  );
}
