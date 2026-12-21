# <img src="docs/logo.svg" alt="Logo do Agro Monitor" width="40" align="center"> Agro Monitor Web

<p align="center">
  <a href="https://github.com/lucas-h-rosa/agro-monitor-web">
    <img src="https://img.shields.io/badge/GitHub-agro--monitor--web-181717?style=for-the-badge&logo=github">
  </a>
  <a href="https://www.linkedin.com/in/lucas-hochmann-rosa">
    <img src="https://img.shields.io/badge/LinkedIn-Lucas_Hochmann_Rosa-0A66C2?style=for-the-badge&logo=linkedin">
  </a>
  <a href="#-tecnologias">
    <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs">
  </a>
  <a href="#-tecnologias">
    <img src="https://img.shields.io/badge/SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white">
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/Licença-MIT-2ea44f?style=for-the-badge">
  </a>
</p>

<p align="center">🇧🇷 Português · <a href="README.en.md">🇺🇸 English</a></p>

> Painel com dados públicos reais do agro do Brasil - rebanhos, lavouras, clima e mercado, com mapa por estado e 5.571 municípios - coletados de APIs abertas, calculados com SQL e publicados como site estático atualizado todo dia.

<p align="center">
  <img src="docs/cover.webp" alt="Painel do Agro Monitor Web com rebanhos, produção de grãos, rankings de municípios e cotação do dólar." width="860">
</p>

---

## 📌 Visão Geral

Os números do agro brasileiro ficam espalhados em portais públicos. O Agro Monitor Web reúne tudo em um painel só: os 27 estados e 5.571 municípios, com rebanhos de aves, suínos e bovinos, produção de soja, milho, trigo e feijão, chuva e temperatura das capitais, além do dólar e da Selic. O projeto nasceu como painel do Oeste Catarinense e foi expandido para o país inteiro.

Nada é simulado. Um script consulta as APIs oficiais, grava os dados em um banco SQLite, consultas SQL calculam totais e rankings, e o Next.js gera um site 100% estático. Uma rotina agendada repete o processo todo dia.

---

## ✨ Funcionalidades

- **Mapa do Brasil:** mapa interativo por estado, com troca de indicador (soja, milho, aves, suínos, bovinos, trigo, feijão) e ranking dos cinco maiores.
- **Visão geral:** totais nacionais, tendências de rebanhos e grãos desde 2020, rankings dos maiores municípios.
- **Painel por estado:** cada um dos 27 estados tem visão geral, rankings, chuva das cidades e a tabela dos seus municípios.
- **Municípios:** tabela com todos os municípios, com busca, filtro por estado e ordenação por indicador, e uma página de detalhe com a série histórica de cada um.
- **Economia:** inflação (IPCA), desemprego, atividade (IBC-Br), PIB trimestral, balança comercial e as expectativas do boletim Focus para os próximos anos.
- **Soja e dólar:** a safra nacional de soja ao lado da média anual do dólar, com variação ano a ano.
- **Animais por habitante:** cabeças de galináceos, suínos e bovinos por pessoa no mapa, nos rankings e na tabela, com a população estimada pelo IBGE (só municípios com 5 mil habitantes ou mais entram nos rankings).
- **Posição do município:** a página de cada município mostra a colocação dele no estado e no Brasil em cada indicador.
- **Clima:** chuva e temperatura diárias dos últimos 30 dias e da previsão de 7 dias nas 27 capitais e em Chapecó.
- **Mercado:** dólar comercial e meta Selic do último ano, séries do Banco Central.
- **Fontes e método:** página que lista cada API usada e explica o fluxo de dados.
- **Atualização automática:** os dados são recoletados todo dia e o site é republicado.

---

## 🧭 Sumário

- [Arquitetura](#️-arquitetura)
- [Tecnologias](#-tecnologias)
- [Regras de construção do projeto](#-regras-de-construção-do-projeto)
- [Requisitos](#️-requisitos)
- [Instalação](#-instalação)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Execução](#️-execução)
- [Interface Web](#️-interface-web)
- [Fontes de dados](#-fontes-de-dados)
- [Avisos](#️-avisos)
- [Fluxo de branches](#-fluxo-de-branches)
- [Autor](#‍-autor)
- [Licença](#-licença)

---

## 🏗️ Arquitetura

```text
agro-monitor-web/
|-- db/
|   |-- schema.sql          # esquema do banco SQLite (estados, municípios, rebanhos, lavouras, clima, câmbio)
|   `-- macro.sql           # indicadores macroeconômicos (séries e expectativas)
|-- scripts/
|   |-- config.ts           # códigos de tabelas do IBGE, cidades do clima e caminhos
|   |-- ingest.ts           # coleta as APIs públicas e grava no SQLite
|   |-- ingest-macro.ts     # coleta a macroeconomia (roda junto ou sozinho)
|   `-- export.ts           # consultas SQL que geram os JSONs do site
|-- src/
|   |-- app/                # páginas: Brasil, estados, municípios, economia, clima, mercado, fontes
|   |-- components/         # mapa, gráficos em SVG, tabela de municípios, logo, layout
|   |-- lib/                # tipos, rótulos e leitura dos JSONs
|   `-- data/generated/     # JSONs gerados no build (não versionados)
|-- docs/
|   |-- logo.svg            # logo do projeto
|   `-- cover.webp          # capa do README
|-- .env.example            # modelo das variáveis de ambiente
|-- .github/workflows/      # deploy diário no GitHub Pages
`-- portfolio.json          # metadados para o portfólio
```

Fluxo: APIs públicas → `ingest.ts` → SQLite → `export.ts` (SQL) → JSON → Next.js estático.

Os JSONs de estado entram no build; o índice de municípios e a série de cada município ficam em `public/data/` e são carregados sob demanda no navegador, para não gerar milhares de páginas estáticas.

---

## 🧰 Tecnologias

- **Next.js 16** (App Router, exportação estática) e **React 19**
- **TypeScript** e **Tailwind CSS 4**
- **SQLite** (`node:sqlite`, nativo do Node 24) com consultas SQL, incluindo funções de janela
- Gráficos em **SVG puro**, sem biblioteca externa
- **GitHub Actions** e **GitHub Pages** para a coleta e a publicação diárias

---

## 📐 Regras de construção do projeto

- Identificadores, rotas, esquema do banco e nomes de arquivo/pasta ficam em **inglês**.
- Interface visível, textos de gráficos e documentação ficam em **português**.
- Comentários no código ficam em **português**, só onde explicam um "porquê" não óbvio.
- Nenhum dado é inventado: tudo vem de APIs públicas e valores ausentes aparecem como "sem dado".
- Nenhuma credencial é necessária: todas as APIs usadas são abertas e sem chave.

---

## ⚙️ Requisitos

- Node.js 24 ou superior (por causa do `node:sqlite` e da execução direta de `.ts`)
- Cerca de 15 minutos para a coleta nacional completa
- npm
- Acesso à internet para a coleta de dados

---

## 🔧 Instalação

```bash
git clone https://github.com/lucas-h-rosa/agro-monitor-web.git
cd agro-monitor-web
npm install
```

---

## 🔐 Variáveis de Ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | Não | Subcaminho do site, por exemplo `/agro-monitor-web` no GitHub Pages. Vazio por padrão. Veja `.env.example`. |

---

## ▶️ Execução

```bash
npm run data:refresh   # coleta as APIs, grava o SQLite e gera os JSONs
npm run data:macro     # atualiza só a macroeconomia no banco existente (rápido)
npm run dev            # servidor de desenvolvimento
npm run build          # coleta os dados e gera o site estático em out/
npm run typecheck      # checagem de tipos
npm run lint           # análise estática
```

---

## 🖥️ Interface Web

| Rota | Conteúdo |
|---|---|
| `/` | Brasil: mapa por estado, totais nacionais, tendências e rankings |
| `/estados/[uf]/` | Painel de um estado: visão geral, chuva e tabela dos municípios |
| `/municipios/` | Tabela com todos os municípios, busca, filtro por estado e ordenação |
| `/municipio/?id=` | Série histórica e posição de um município no estado e no Brasil |
| `/economia/` | Inflação, juros, emprego, PIB, comércio exterior e expectativas |
| `/clima/` | Chuva e temperatura das 27 capitais e de Chapecó |
| `/mercado/` | Dólar, meta Selic e cruzamento entre soja e dólar |
| `/fontes/` | APIs usadas e método |

---

## 📡 Fontes de dados

| Fonte | Uso |
|---|---|
| [IBGE - Localidades](https://servicodados.ibge.gov.br/api/docs/localidades) | Estados e municípios do Brasil |
| [IBGE - Malhas](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3) | Contorno dos estados para o mapa |
| [IBGE - SIDRA, tabela 3939](https://sidra.ibge.gov.br/tabela/3939) | Efetivo de rebanhos por município e ano |
| [IBGE - SIDRA, tabela 1612](https://sidra.ibge.gov.br/tabela/1612) | Produção e área colhida de soja, milho, trigo e feijão |
| [IBGE - SIDRA, tabela 6579](https://sidra.ibge.gov.br/tabela/6579) | População estimada por município |
| [Open-Meteo](https://open-meteo.com/) | Chuva e temperatura (histórico recente e previsão) |
| [Banco Central - SGS](https://dadosabertos.bcb.gov.br/) | Dólar (série 1), meta Selic (432), IPCA (433 e 13522), desemprego (24369) e IBC-Br (24364) |
| [Banco Central - Focus](https://dadosabertos.bcb.gov.br/dataset/expectativas-mercado) | Expectativas de mercado para IPCA, PIB, Selic e dólar |
| [IBGE - SIDRA, tabela 5932](https://sidra.ibge.gov.br/tabela/5932) | PIB trimestral |
| [Comex Stat (MDIC)](https://comexstat.mdic.gov.br/) | Exportações e importações mensais |

Os números do IBGE têm defasagem natural: a pesquisa mais recente costuma ser a do ano anterior.

---

## ⚠️ Avisos

- Os dados do IBGE são anuais e têm defasagem: a pesquisa mais recente costuma ser a do ano anterior.
- Valores sigilosos ou ausentes na fonte aparecem como "sem dado".
- A previsão do tempo vem da Open-Meteo e serve como referência, não como boletim oficial.
- Projeto de portfólio, sem relação oficial com IBGE, Banco Central ou Open-Meteo.

---

## 🌳 Fluxo de branches

- `main`: versão estável, publicada no GitHub Pages.
- `develop`: branch de integração para novas funcionalidades.

---

## 👨‍💻 Autor

**Lucas Hochmann Rosa**

- Repositório: <https://github.com/lucas-h-rosa/agro-monitor-web>
- GitHub: <https://github.com/lucas-h-rosa>
- LinkedIn: <https://www.linkedin.com/in/lucas-hochmann-rosa>
- E-mail: contato.lucashrosa@gmail.com

---

## 📄 Licença

Licenciado sob MIT. Sinta-se livre para usar, modificar e distribuir, mantendo o aviso de copyright e atribuindo crédito a Lucas Hochmann Rosa. Consulte [LICENSE](./LICENSE).
