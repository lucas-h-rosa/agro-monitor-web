import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LineChart } from "@/components/charts";
import { Card, PageTitle } from "@/components/ui";
import { getMunicipality, municipalities } from "@/lib/data";
import { formatCompact, formatNumber, productLabel, speciesLabel } from "@/lib/labels";
import type { Product, Species } from "@/lib/types";

type Props = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return municipalities.map((item) => ({ id: String(item.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const item = getMunicipality(Number(id));
  return { title: item?.name ?? "Município" };
}

const species: Species[] = ["poultry", "swine", "cattle"];
const products: Product[] = ["soybean", "corn", "wheat", "beans"];

export default async function MunicipalityPage({ params }: Props) {
  const { id } = await params;
  const item = getMunicipality(Number(id));
  if (!item) notFound();

  const herdSeries = species
    .map((kind, index) => ({
      name: speciesLabel[kind],
      color: ["#1f5c3a", "#b4730f", "#2b5c8a"][index],
      points: item.livestock.filter((row) => row.species === kind).map((row) => ({ x: String(row.year), y: row.heads })),
    }))
    .filter((series) => series.points.length > 1);

  const cropSeries = products
    .map((product, index) => ({
      name: productLabel[product],
      color: ["#1f5c3a", "#b4730f", "#2b5c8a", "#8a3a62"][index],
      points: item.crops.filter((row) => row.product === product && row.tons !== null).map((row) => ({ x: String(row.year), y: row.tons as number })),
    }))
    .filter((series) => series.points.length > 1);

  const latestYear = Math.max(...item.livestock.map((row) => row.year));

  return (
    <>
      <Link href="/municipios/" className="mb-4 inline-block text-sm text-muted hover:text-brand">
        Voltar
      </Link>
      <PageTitle title={item.name} description={`Microrregião de ${item.microregion}, Oeste Catarinense. Código IBGE ${item.id}.`} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Rebanhos" subtitle="Cabeças por ano">
          {herdSeries.length > 0 ? <LineChart series={herdSeries} /> : <p className="text-sm text-muted">Sem série suficiente.</p>}
          <ul className="mt-4 grid grid-cols-3 gap-3 text-sm">
            {species.map((kind) => {
              const value = item.livestock.find((row) => row.species === kind && row.year === latestYear)?.heads;
              return (
                <li key={kind}>
                  <p className="text-xs text-muted">{speciesLabel[kind]}</p>
                  <p className="font-mono">{value === undefined ? "sem dado" : formatCompact(value)}</p>
                </li>
              );
            })}
          </ul>
        </Card>
        <Card title="Lavouras" subtitle="Toneladas produzidas por ano">
          {cropSeries.length > 0 ? <LineChart series={cropSeries} /> : <p className="text-sm text-muted">Sem produção registrada para este município.</p>}
          <ul className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
            {products.map((product) => {
              const value = item.crops.filter((row) => row.product === product).at(-1);
              return (
                <li key={product}>
                  <p className="text-xs text-muted">{productLabel[product]}</p>
                  <p className="font-mono">{value?.tons == null ? "sem dado" : `${formatNumber(value.tons)} t`}</p>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
