import { BrazilMap } from "@/components/brazil-map";
import { Overview } from "@/components/overview";
import Link from "next/link";
import { Card, PageTitle, Stat } from "@/components/ui";
import { brazilMap, macroSeries, national } from "@/lib/data";
import { formatDecimal } from "@/lib/labels";

export default function HomePage() {
  const ipca = macroSeries("ipca_12m").at(-1);
  const jobless = macroSeries("unemployment").at(-1);
  const years = { herd: national.latestHerdYear, crop: national.latestCropYear };
  return (
    <>
      <PageTitle
        title="O agro do Brasil em números"
        description={`Rebanhos, lavouras, clima e mercado de ${national.municipalityCount.toLocaleString("pt-BR")} municípios e 27 estados, a partir de APIs públicas reais, atualizados todos os dias.`}
      />
      <Card title="Mapa por estado" subtitle="Escolha o indicador e clique em um estado para abrir o painel dele" className="mb-10">
        <BrazilMap states={national.states} map={brazilMap} latestYear={years} />
      </Card>
      <section className="mb-10 border-t-2 border-fg pt-3">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-xl font-semibold">Economia hoje</h2>
          <Link href="/economia/" className="text-sm text-brand underline">
            Ver inflação, emprego, PIB e comércio exterior
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat label="Inflação em 12 meses" value={ipca ? `${formatDecimal(ipca.value)}%` : "sem dado"} hint="IPCA" />
          <Stat label="Meta Selic" value={`${national.selic.value.toFixed(2).replace(".", ",")}%`} hint="Ao ano" />
          <Stat label="Desemprego" value={jobless ? `${formatDecimal(jobless.value)}%` : "sem dado"} hint="PNAD Contínua" />
          <Stat label="Dólar (venda)" value={`R$ ${national.usd.value.toFixed(2).replace(".", ",")}`} hint="Banco Central" />
        </div>
      </section>
      <Overview scope={national} years={years} showUf />
    </>
  );
}
