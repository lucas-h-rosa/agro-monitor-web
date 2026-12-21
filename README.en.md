# <img src="docs/logo.svg" alt="Agro Monitor logo" width="40" align="center"> Agro Monitor Web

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
    <img src="https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge">
  </a>
</p>

<p align="center"><a href="README.md">🇧🇷 Português</a> · 🇺🇸 English</p>

> Dashboard with real public data on Brazilian agriculture - livestock, crops, weather and markets, with a state map and 5,571 municipalities - collected from open APIs, computed with SQL and published as a static site refreshed daily.

<p align="center">
  <img src="docs/cover.webp" alt="Agro Monitor Web dashboard with livestock, grain production, municipality rankings and the dollar exchange rate." width="860">
</p>

---

## 📌 Overview

Brazilian agriculture numbers are scattered across public portals. Agro Monitor Web brings them together in one dashboard: all 27 states and 5,571 municipalities, with poultry, swine and cattle herds, soybean, corn, wheat and bean production, rainfall and temperature in the capitals, plus the dollar exchange rate and the Selic rate. The project started as a dashboard for western Santa Catarina and was expanded to the whole country.

Nothing is simulated. A script queries the official APIs and stores the data in a SQLite database, SQL queries compute totals and rankings, and Next.js generates a 100% static site. A scheduled job repeats the process every day.

---

## ✨ Features

- **Brazil map:** interactive state map with a switchable indicator (soybeans, corn, poultry, swine, cattle, wheat, beans) and a top-five ranking.
- **Overview:** national totals, livestock and grain trends since 2020, rankings of the largest municipalities.
- **State dashboards:** each of the 27 states has an overview, rankings, city rainfall and a table of its municipalities.
- **Municipalities:** a table with every municipality, with search, state filter and sorting by indicator, and a detail page with the historical series of each one.
- **Economy:** inflation (IPCA), unemployment, activity (IBC-Br), quarterly GDP, trade balance and the Focus survey expectations for the coming years.
- **Soybeans and the dollar:** the national soybean harvest next to the yearly average dollar rate, with year-over-year change.
- **Animals per inhabitant:** poultry, swine and cattle heads per person on the map, in the rankings and in the table, using the IBGE population estimate (only municipalities with 5,000 inhabitants or more enter the rankings).
- **Municipality ranking:** each municipality page shows its position in the state and in Brazil for every indicator.
- **Weather:** daily rainfall and temperature for the last 30 days and the 7-day forecast in the 27 capitals and Chapecó.
- **Market:** commercial dollar rate and Selic target over the last year, from the Central Bank.
- **Sources and method:** a page listing every API used and explaining the data flow.
- **Automatic updates:** data is recollected every day and the site is republished.

---

## 🧭 Table of Contents

- [Architecture](#️-architecture)
- [Technologies](#-technologies)
- [Project building rules](#-project-building-rules)
- [Requirements](#️-requirements)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Running](#️-running)
- [Web Interface](#️-web-interface)
- [Data sources](#-data-sources)
- [Notices](#️-notices)
- [Branch workflow](#-branch-workflow)
- [Author](#‍-author)
- [License](#-license)

---

## 🏗️ Architecture

```text
agro-monitor-web/
|-- db/
|   |-- schema.sql          # SQLite schema (states, municipalities, livestock, crops, weather, exchange rates)
|   `-- macro.sql           # macroeconomic indicators (series and expectations)
|-- scripts/
|   |-- config.ts           # IBGE table codes, weather cities and paths
|   |-- ingest.ts           # collects the public APIs and writes to SQLite
|   |-- ingest-macro.ts     # collects macroeconomics (runs together or alone)
|   `-- export.ts           # SQL queries that generate the site's JSON files
|-- src/
|   |-- app/                # pages: Brazil, states, municipalities, economy, weather, market, sources
|   |-- components/         # map, SVG charts, municipalities table, logo, layout
|   |-- lib/                # types, labels and JSON loading
|   `-- data/generated/     # JSON files generated at build time (not versioned)
|-- docs/
|   |-- logo.svg            # project logo
|   `-- cover.webp          # README cover
|-- .env.example            # environment variables template
|-- .github/workflows/      # daily deploy to GitHub Pages
`-- portfolio.json          # portfolio metadata
```

Flow: public APIs → `ingest.ts` → SQLite → `export.ts` (SQL) → JSON → static Next.js.

State JSON files go into the build; the municipality index and each municipality's series live in `public/data/` and are loaded on demand in the browser, to avoid generating thousands of static pages.

---

## 🧰 Technologies

- **Next.js 16** (App Router, static export) e **React 19**
- **TypeScript** e **Tailwind CSS 4**
- **SQLite** (`node:sqlite`, built into Node 24) with SQL queries, including window functions
- Charts in **plain SVG**, with no external library
- **GitHub Actions** e **GitHub Pages** for the daily collection and publishing

---

## 📐 Project building rules

- Identifiers, routes, the database schema and file/folder names are in **English**.
- Visible interface, chart texts and documentation are in **Portuguese**.
- Code comments are in **Portuguese**, only where they explain a non-obvious "why".
- No data is made up: everything comes from public APIs and missing values show as "sem dado" (no data).
- No credentials are needed: all the APIs used are open and keyless.

---

## ⚙️ Requirements

- Node.js 24 or later (because of `node:sqlite` and direct execution of `.ts` files)
- About 15 minutes for the full national data collection
- npm
- Internet access for data collection

---

## 🔧 Installation

```bash
git clone https://github.com/lucas-h-rosa/agro-monitor-web.git
cd agro-monitor-web
npm install
```

---

## 🔐 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | No | Site subpath, for example `/agro-monitor-web` on GitHub Pages. Empty by default. See `.env.example`. |

---

## ▶️ Running

```bash
npm run data:refresh   # collects the APIs, writes SQLite and generates the JSON files
npm run data:macro     # refreshes only macroeconomics in the existing database (fast)
npm run dev            # development server
npm run build          # collects data and builds the static site in out/
npm run typecheck      # type checking
npm run lint           # static analysis
```

---

## 🖥️ Web Interface

| Route | Content |
|---|---|
| `/` | Brazil: state map, national totals, trends and rankings |
| `/estados/[uf]/` | A state dashboard: overview, rainfall and municipality table |
| `/municipios/` | Table with every municipality, search, state filter and sorting |
| `/municipio/?id=` | Historical series and ranking of a municipality in the state and in Brazil |
| `/economia/` | Inflation, interest rates, jobs, GDP, foreign trade and expectations |
| `/clima/` | Rainfall and temperature for the 27 capitals and Chapecó |
| `/mercado/` | Dollar, Selic target and soybean-dollar comparison |
| `/fontes/` | APIs used and method |

---

## 📡 Data sources

| Source | Use |
|---|---|
| [IBGE - Localidades](https://servicodados.ibge.gov.br/api/docs/localidades) | States and municipalities of Brazil |
| [IBGE - Malhas](https://servicodados.ibge.gov.br/api/docs/malhas?versao=3) | State outlines for the map |
| [IBGE - SIDRA, tabela 3939](https://sidra.ibge.gov.br/tabela/3939) | Livestock herds by municipality and year |
| [IBGE - SIDRA, tabela 1612](https://sidra.ibge.gov.br/tabela/1612) | Production and harvested area of soybeans, corn, wheat and beans |
| [IBGE - SIDRA, table 6579](https://sidra.ibge.gov.br/tabela/6579) | Estimated population by municipality |
| [Open-Meteo](https://open-meteo.com/) | Rainfall and temperature (recent history and forecast) |
| [Banco Central - SGS](https://dadosabertos.bcb.gov.br/) | Dollar (series 1), Selic target (432), IPCA (433 and 13522), unemployment (24369) and IBC-Br (24364) |
| [Banco Central - Focus](https://dadosabertos.bcb.gov.br/dataset/expectativas-mercado) | Market expectations for IPCA, GDP, Selic and the dollar |
| [IBGE - SIDRA, table 5932](https://sidra.ibge.gov.br/tabela/5932) | Quarterly GDP |
| [Comex Stat (MDIC)](https://comexstat.mdic.gov.br/) | Monthly exports and imports |

IBGE figures have a natural lag: the latest survey is usually from the previous year.

---

## ⚠️ Notices

- IBGE data is annual and lagged: the latest survey is usually from the previous year.
- Confidential or missing values in the source show as "sem dado" (no data).
- The weather forecast comes from Open-Meteo and is a reference, not an official bulletin.
- Portfolio project, with no official relationship with IBGE, the Central Bank or Open-Meteo.

---

## 🌳 Branch workflow

- `main`: stable version, published on GitHub Pages.
- `develop`: integration branch for new features.

---

## 👨‍💻 Author

**Lucas Hochmann Rosa**

- Repository: <https://github.com/lucas-h-rosa/agro-monitor-web>
- GitHub: <https://github.com/lucas-h-rosa>
- LinkedIn: <https://www.linkedin.com/in/lucas-hochmann-rosa>
- Email: contato.lucashrosa@gmail.com

---

## 📄 License

Licensed under MIT. Feel free to use, modify and distribute it, keeping the copyright notice and crediting Lucas Hochmann Rosa. See [LICENSE](./LICENSE).
