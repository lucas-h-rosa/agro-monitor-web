import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/ui";
import { MunicipalityTable } from "@/components/municipality-table";
import { Overview } from "@/components/overview";
import { getState, national } from "@/lib/data";
import { formatDecimal } from "@/lib/labels";

type Props = { params: Promise<{ uf: string }> };

export function generateStaticParams() {
  return national.states.map((state) => ({ uf: state.uf }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { uf } = await params;
  return { title: getState(uf).state.name };
}

export default async function StatePage({ params }: Props) {
  const { uf } = await params;
  const summary = getState(uf);
  const years = { herd: summary.latestHerdYear, crop: summary.latestCropYear };

  return (
    <>
      <Link href="/" className="mb-4 inline-block text-sm text-muted hover:text-brand">
        Voltar ao Brasil
      </Link>
      <PageTitle
        title={summary.state.name}
        description={`Região ${summary.state.region}, com ${summary.municipalityCount.toLocaleString("pt-BR")} municípios. Dados do IBGE, da Open-Meteo e do Banco Central.`}
      />
      <Overview scope={summary} years={years} showUf={false} />

      {summary.rainSummary.length > 0 && (
        <Card title="Chuva" subtitle="Milímetros nos últimos 30 dias e previstos para os próximos 7" className="mt-8">
          <ul className="grid gap-4 sm:grid-cols-2">
            {summary.rainSummary.map((row) => (
              <li key={row.city}>
                <p className="font-medium">{row.city}</p>
                <p className="font-mono text-2xl">{formatDecimal(row.past)} mm</p>
                <p className="text-xs text-muted">{formatDecimal(row.forecast)} mm previstos</p>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <section className="mt-10">
        <h2 className="mb-4 border-t-2 border-fg pt-3 text-xl font-semibold">Municípios de {summary.state.name}</h2>
        <MunicipalityTable uf={uf} year={years} />
      </section>
    </>
  );
}
