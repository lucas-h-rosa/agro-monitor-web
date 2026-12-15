import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/ui";
import { formatDate } from "@/lib/labels";
import { national } from "@/lib/data";

export const metadata: Metadata = { title: "Fontes" };

const sources = [
  {
    name: "IBGE - Localidades",
    use: "Lista dos 27 estados e dos 5.570 municípios do Brasil.",
    url: "https://servicodados.ibge.gov.br/api/docs/localidades",
  },
  {
    name: "IBGE - SIDRA, tabela 3939",
    use: "Efetivo dos rebanhos (bovinos, suínos e galináceos) por município e ano.",
    url: "https://sidra.ibge.gov.br/tabela/3939",
  },
  {
    name: "IBGE - SIDRA, tabela 1612",
    use: "Produção e área colhida de soja, milho, trigo e feijão por município e ano.",
    url: "https://sidra.ibge.gov.br/tabela/1612",
  },
  {
    name: "Open-Meteo",
    use: "Chuva e temperatura diárias (histórico recente e previsão) nas 27 capitais e em Chapecó.",
    url: "https://open-meteo.com/",
  },
  {
    name: "IBGE - Malhas",
    use: "Contorno dos estados usado no mapa do Brasil.",
    url: "https://servicodados.ibge.gov.br/api/docs/malhas?versao=3",
  },
  {
    name: "Banco Central - SGS",
    use: "Dólar comercial (série 1) e meta Selic (série 432).",
    url: "https://dadosabertos.bcb.gov.br/",
  },
];

export default function SourcesPage() {
  return (
    <>
      <PageTitle
        title="Fontes e método"
        description="Nenhum dado deste painel é inventado: tudo vem de APIs públicas, coletado e gravado em um banco SQLite, e exportado como páginas estáticas."
      />
      <Card title="APIs públicas" subtitle={`Última coleta: ${formatDate(national.updatedAt)}`}>
        <ul className="space-y-4">
          {sources.map((source) => (
            <li key={source.name}>
              <a href={source.url} className="font-medium text-brand hover:underline" rel="noreferrer" target="_blank">
                {source.name}
              </a>
              <p className="text-sm text-muted">{source.use}</p>
            </li>
          ))}
        </ul>
      </Card>
      <Card title="Como funciona" className="mt-6">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted">
          <li>Um script consulta as APIs e grava tudo em um banco SQLite (esquema em db/schema.sql).</li>
          <li>Consultas SQL calculam totais, rankings e séries e geram arquivos JSON.</li>
          <li>O Next.js lê esses JSONs e gera um site 100% estático.</li>
          <li>Uma rotina agendada repete o processo todos os dias e republica o site.</li>
        </ol>
        <p className="mt-4 text-xs text-muted">
          Os números do IBGE têm defasagem natural: a pesquisa mais recente costuma ser a do ano anterior. Valores sigilosos ou
          ausentes aparecem como &quot;sem dado&quot;.
        </p>
      </Card>
    </>
  );
}
