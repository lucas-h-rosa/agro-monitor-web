import Link from "next/link";
import { BarList, LineChart } from "@/components/charts";
import { Card, PageTitle, Stat } from "@/components/ui";
import { overview } from "@/lib/data";
import { formatCompact, formatDecimal, formatNumber, formatPercent, productLabel, speciesLabel } from "@/lib/labels";
import type { Product, Species } from "@/lib/types";

const species: Species[] = ["poultry", "swine", "cattle"];
const products: Product[] = ["soybean", "corn", "wheat", "beans"];
const colors = { poultry: "#1f5c3a", swine: "#b4730f", cattle: "#2b5c8a" } as const;

export default function HomePage() {
  const { herdByYear, cropByYear, topHerd, topCrop, usd, selic, rainSummary, latestHerdYear, latestCropYear } = overview;
  const herdOf = (kind: Species) => herdByYear.find((row) => row.species === kind && row.year === latestHerdYear)?.total ?? 0;
  const soy = cropByYear.find((row) => row.product === "soybean" && row.year === latestCropYear);
  const herdSeries = (kind: Species) => ({
    name: speciesLabel[kind],
    color: colors[kind],
    points: herdByYear.filter((row) => row.species === kind).map((row) => ({ x: String(row.year), y: row.total })),
  });
  const chapeco = rainSummary.find((row) => row.city === "Chapecó");

  return (
    <>
      <PageTitle
        title="Agro do Oeste Catarinense em números"
        description={`Rebanhos, lavouras, clima e mercado de ${overview.municipalityCount} municípios, a partir de APIs públicas reais e atualizados automaticamente.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={`Aves (${latestHerdYear})`} value={formatCompact(herdOf("poultry"))} hint="Galináceos na região" />
        <Stat label={`Suínos (${latestHerdYear})`} value={formatCompact(herdOf("swine"))} hint="Cabeças na região" />
        <Stat label={`Soja (${latestCropYear})`} value={`${formatCompact(soy?.tons ?? 0)} t`} hint={`${formatNumber(soy?.area ?? 0)} ha colhidos`} />
        <Stat
          label="Dólar (venda)"
          value={`R$ ${usd.value.toFixed(2).replace(".", ",")}`}
          hint={`${formatPercent(usd.change30d)} em 30 dias`}
          tone={usd.change30d > 0 ? "up" : "down"}
        />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Rebanhos da região" subtitle="Total de cabeças por ano (IBGE, Pecuária Municipal)">
          {/* Aves são ~14x mais numerosas: escalas separadas deixam suínos e bovinos legíveis. */}
          <LineChart height={120} series={[herdSeries("poultry")]} />
          <div className="mt-2">
            <LineChart height={120} series={[herdSeries("swine"), herdSeries("cattle")]} />
          </div>
        </Card>
        <Card title="Produção de grãos" subtitle="Toneladas por ano (IBGE, Produção Agrícola Municipal)">
          <LineChart
            series={products.map((product, index) => ({
              name: productLabel[product],
              color: ["#1f5c3a", "#b4730f", "#2b5c8a", "#8a3a62"][index],
              points: cropByYear.filter((row) => row.product === product).map((row) => ({ x: String(row.year), y: row.tons })),
            }))}
          />
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {species.map((kind) => (
          <Card key={kind} title={`Top 5: ${speciesLabel[kind]}`} subtitle={`Cabeças em ${latestHerdYear}`}>
            <BarList
              items={topHerd
                .filter((row) => row.species === kind)
                .slice(0, 5)
                .map((row) => ({ label: row.name, value: row.value }))}
            />
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Maiores produtores de soja" subtitle={`Toneladas em ${latestCropYear}`}>
          <BarList
            items={topCrop
              .filter((row) => row.product === "soybean")
              .slice(0, 8)
              .map((row) => ({ label: row.name, value: row.value, href: `/municipios/${row.id}/` }))}
            unit=" t"
          />
        </Card>
        <Card title="Chuva em Chapecó" subtitle="Últimos 30 dias e próximos 7 (Open-Meteo)">
          <p className="font-mono text-3xl font-semibold">{formatDecimal(chapeco?.past ?? 0)} mm</p>
          <p className="mt-1 text-sm text-muted">
            nos últimos 30 dias, com {formatDecimal(chapeco?.forecast ?? 0)} mm previstos para os próximos 7.
          </p>
          <p className="mt-4 text-sm text-muted">
            Selic meta: <span className="font-mono text-fg">{formatDecimal(selic.value)}% a.a.</span>
          </p>
          <Link href="/clima/" className="mt-4 inline-block text-sm text-brand hover:underline">
            Ver o clima de todas as cidades
          </Link>
        </Card>
      </div>
    </>
  );
}
