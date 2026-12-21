import Link from "next/link";
import { BarList, LineChart } from "@/components/charts";
import { Card, Stat } from "@/components/ui";
import { formatCompact, formatNumber, formatRatio, productLabel, speciesLabel } from "@/lib/labels";
import { productColors, speciesColor } from "@/lib/palette";
import type { Product, Scope, Species } from "@/lib/types";

const species: Species[] = ["poultry", "swine", "cattle"];
const products: Product[] = ["soybean", "corn", "wheat", "beans"];

// Visão geral reutilizada pelo Brasil e por cada estado. `showUf` marca o estado ao lado do município.
export function Overview({ scope, years, showUf }: { scope: Scope; years: { herd: number; crop: number }; showUf: boolean }) {
  const { herdByYear, cropByYear, topHerd, topCrop } = scope;
  const herdOf = (kind: Species) => herdByYear.find((row) => row.species === kind && row.year === years.herd)?.total ?? 0;
  const soy = cropByYear.find((row) => row.product === "soybean" && row.year === years.crop);
  const corn = cropByYear.find((row) => row.product === "corn" && row.year === years.crop);
  const herdSeries = (kind: Species) => ({
    name: speciesLabel[kind],
    color: speciesColor[kind],
    points: herdByYear.filter((row) => row.species === kind).map((row) => ({ x: String(row.year), y: row.total })),
  });
  const label = (row: { name: string; uf: string }) => (showUf ? `${row.name} (${row.uf})` : row.name);
  const link = (id: number) => `/municipio/?id=${id}`;

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={`Aves (${years.herd})`} value={formatCompact(herdOf("poultry"))} hint="Galináceos" />
        <Stat label={`Suínos (${years.herd})`} value={formatCompact(herdOf("swine"))} hint="Cabeças" />
        <Stat label={`Soja (${years.crop})`} value={`${formatCompact(soy?.tons ?? 0)} t`} hint={`${formatNumber(soy?.area ?? 0)} ha colhidos`} />
        <Stat label={`Milho (${years.crop})`} value={`${formatCompact(corn?.tons ?? 0)} t`} hint={`${formatNumber(corn?.area ?? 0)} ha colhidos`} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card title="Rebanhos" subtitle="Total de cabeças por ano (IBGE, Pecuária Municipal)">
          {/* Aves são muito mais numerosas: escalas separadas deixam suínos e bovinos legíveis. */}
          <LineChart height={120} series={[herdSeries("poultry")]} />
          <div className="mt-2">
            <LineChart height={120} series={[herdSeries("swine"), herdSeries("cattle")]} />
          </div>
        </Card>
        <Card title="Produção de grãos" subtitle="Toneladas por ano (IBGE, Produção Agrícola Municipal)">
          <LineChart
            series={products.map((product, index) => ({
              name: productLabel[product],
              color: productColors[index],
              points: cropByYear.filter((row) => row.product === product).map((row) => ({ x: String(row.year), y: row.tons })),
            }))}
          />
        </Card>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        {species.map((kind) => (
          <Card key={kind} title={`Top 5: ${speciesLabel[kind]}`} subtitle={`Cabeças em ${years.herd}`}>
            <BarList items={topHerd.filter((row) => row.species === kind).slice(0, 5).map((row) => ({ label: label(row), value: row.value, href: link(row.id) }))} />
          </Card>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="border-t-2 border-fg pt-3 text-xl font-semibold leading-tight">Animais por habitante</h2>
        <p className="mb-4 mt-0.5 text-xs text-muted">
          Cabeças por pessoa em {years.herd}, com a população estimada pelo IBGE ({formatCompact(scope.population)} de pessoas). Os rankings só incluem municípios com 5 mil habitantes ou mais.
        </p>
        <div className="grid gap-6 lg:grid-cols-3">
          {species.map((kind) => (
            <div key={kind}>
              <p className="text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted">{speciesLabel[kind]}</p>
              <p className="mt-1 font-display text-4xl font-semibold leading-tight">
                {scope.population > 0 ? formatRatio(herdOf(kind) / scope.population) : "sem dado"}
                <span className="ml-1.5 font-sans text-sm font-normal text-muted">por pessoa</span>
              </p>
              <div className="mt-4">
                <BarList
                  items={scope.topPerCapita.filter((row) => row.species === kind).slice(0, 5).map((row) => ({ label: label(row), value: row.value, href: link(row.id) }))}
                  unit=" por pessoa"
                  format={formatRatio}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        {(["soybean", "corn"] as Product[]).map((product) => (
          <Card key={product} title={`Maiores produtores de ${productLabel[product].toLowerCase()}`} subtitle={`Toneladas em ${years.crop}`}>
            <BarList items={topCrop.filter((row) => row.product === product).slice(0, 8).map((row) => ({ label: label(row), value: row.value, href: link(row.id) }))} unit=" t" />
          </Card>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        Quer comparar mais?{" "}
        <Link href="/municipios/" className="text-brand underline">
          Veja a tabela com todos os municípios
        </Link>
        .
      </p>
    </>
  );
}
