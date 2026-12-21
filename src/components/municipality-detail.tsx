"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { LineChart } from "@/components/charts";
import { Card, PageTitle } from "@/components/ui";
import { formatCompact, formatNumber, formatRatio, metricLabel, productLabel, speciesLabel } from "@/lib/labels";
import { productColors, speciesColor } from "@/lib/palette";
import type { IndexRow, Metric, MunicipalityDetail, Product, Species } from "@/lib/types";

const species: Species[] = ["poultry", "swine", "cattle"];
const products: Product[] = ["soybean", "corn", "wheat", "beans"];
// Mesma ordem das colunas do índice de municípios.
const metrics: Metric[] = ["poultry", "swine", "cattle", "soybean", "corn", "wheat", "beans"];
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function MunicipalityView() {
  const id = useSearchParams().get("id");
  const [item, setItem] = useState<MunicipalityDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [index, setIndex] = useState<IndexRow[] | null>(null);

  useEffect(() => {
    if (!id || !/^\d+$/.test(id)) return;
    fetch(`${basePath}/data/m/${id}.json`)
      .then((response) => (response.ok ? (response.json() as Promise<MunicipalityDetail>) : Promise.reject(new Error("falha"))))
      .then(setItem)
      .catch(() => setFailed(true));
  }, [id]);

  // O índice é o mesmo da tabela de municípios, então o navegador já o tem em cache.
  useEffect(() => {
    fetch(`${basePath}/data/index.json`)
      .then((response) => (response.ok ? (response.json() as Promise<IndexRow[]>) : Promise.reject(new Error("falha"))))
      .then(setIndex)
      .catch(() => setIndex(null));
  }, []);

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
  // Posição entre os municípios do estado e do Brasil, só onde há produção ou rebanho.
  const mine = index?.find((row) => row[0] === item.id);
  const ranks = mine
    ? metrics.flatMap((metric, position) => {
        const value = mine[3 + position] as number | null;
        if (!value) return [];
        const better = (rows: IndexRow[]) => rows.filter((row) => ((row[3 + position] as number | null) ?? 0) > value).length + 1;
        const inState = index!.filter((row) => row[2] === item.uf && (row[3 + position] as number | null));
        const inBrazil = index!.filter((row) => row[3 + position]);
        return [{ metric, value, state: better(inState), stateTotal: inState.length, brazil: better(inBrazil), brazilTotal: inBrazil.length }];
      })
    : [];
  const latestYear = Math.max(0, ...item.livestock.map((row) => row.year));
  // Animais por habitante no ano mais recente do rebanho.
  const population = item.population ?? 0;
  const perPerson = population
    ? species.flatMap((kind) => {
        const heads = item.livestock.find((row) => row.species === kind && row.year === latestYear)?.heads;
        return heads ? [{ kind, ratio: heads / population }] : [];
      })
    : [];

  return (
    <>
      <Link href={`/estados/${item.uf}/`} className="mb-4 inline-block text-sm text-muted hover:text-brand">
        Voltar para {item.state}
      </Link>
      <PageTitle title={item.name} description={`${item.state} (${item.uf}), microrregião de ${item.microregion}. Código IBGE ${item.id}.`} />
      {population > 0 && perPerson.length > 0 && (
        <Card title="Animais por habitante" subtitle={`${formatNumber(population)} habitantes, rebanho de ${latestYear}`} className="mb-8">
          <ul className="grid gap-4 sm:grid-cols-3">
            {perPerson.map(({ kind, ratio }) => (
              <li key={kind}>
                <p className="text-xs text-muted">{speciesLabel[kind]}</p>
                <p className="font-mono text-2xl">{formatRatio(ratio)}</p>
                <p className="text-xs text-muted">por pessoa</p>
              </li>
            ))}
          </ul>
        </Card>
      )}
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
      {ranks.length > 0 && (
        <Card title="Posição no ranking" subtitle="Entre os municípios com produção ou rebanho registrado, no ano mais recente" className="mt-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="py-2">Indicador</th>
                  <th className="py-2 text-right">Valor</th>
                  <th className="py-2 text-right">No estado</th>
                  <th className="py-2 text-right">No Brasil</th>
                </tr>
              </thead>
              <tbody>
                {ranks.map((row) => (
                  <tr key={row.metric} className="border-t border-line">
                    <td className="py-2">{metricLabel[row.metric]}</td>
                    <td className="py-2 text-right font-mono">{formatCompact(row.value)}</td>
                    <td className="py-2 text-right font-mono">
                      {row.state}º <span className="text-xs text-muted">de {formatNumber(row.stateTotal)}</span>
                    </td>
                    <td className="py-2 text-right font-mono">
                      {row.brazil}º <span className="text-xs text-muted">de {formatNumber(row.brazilTotal)}</span>
                    </td>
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
