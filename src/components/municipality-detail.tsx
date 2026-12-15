"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LineChart } from "@/components/charts";
import { Card, PageTitle } from "@/components/ui";
import { formatCompact, formatNumber, productLabel, speciesLabel } from "@/lib/labels";
import { productColors, speciesColor } from "@/lib/palette";
import type { MunicipalityDetail, Product, Species } from "@/lib/types";

const species: Species[] = ["poultry", "swine", "cattle"];
const products: Product[] = ["soybean", "corn", "wheat", "beans"];
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function MunicipalityView() {
  const id = useSearchParams().get("id");
  const [item, setItem] = useState<MunicipalityDetail | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!id || !/^\d+$/.test(id)) return;
    fetch(`${basePath}/data/m/${id}.json`)
      .then((response) => (response.ok ? (response.json() as Promise<MunicipalityDetail>) : Promise.reject(new Error("falha"))))
      .then(setItem)
      .catch(() => setFailed(true));
  }, [id]);

  if (!id || !/^\d+$/.test(id) || failed) {
    return (
      <p className="text-muted">
        Município não encontrado. <Link href="/municipios/" className="text-brand underline">Volte à lista de municípios</Link>.
      </p>
    );
  }
  if (!item) return <p className="text-sm text-muted">Carregando...</p>;

  const herdSeries = species
    .map((kind) => ({
      name: speciesLabel[kind],
      color: speciesColor[kind],
      points: item.livestock.filter((row) => row.species === kind).map((row) => ({ x: String(row.year), y: row.heads })),
    }))
    .filter((series) => series.points.length > 1);
  const cropSeries = products
    .map((product, index) => ({
      name: productLabel[product],
      color: productColors[index],
      points: item.crops.filter((row) => row.product === product && row.tons !== null).map((row) => ({ x: String(row.year), y: row.tons as number })),
    }))
    .filter((series) => series.points.length > 1);
  const latestYear = Math.max(0, ...item.livestock.map((row) => row.year));

  return (
    <>
      <Link href={`/estados/${item.uf}/`} className="mb-4 inline-block text-sm text-muted hover:text-brand">
        Voltar para {item.state}
      </Link>
      <PageTitle title={item.name} description={`${item.state} (${item.uf}), microrregião de ${item.microregion}. Código IBGE ${item.id}.`} />
      <div className="grid gap-8 lg:grid-cols-2">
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
