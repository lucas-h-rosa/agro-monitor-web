import { BrazilMap } from "@/components/brazil-map";
import { Overview } from "@/components/overview";
import { Card, PageTitle } from "@/components/ui";
import { brazilMap, national } from "@/lib/data";

export default function HomePage() {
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
      <Overview scope={national} years={years} showUf />
    </>
  );
}
