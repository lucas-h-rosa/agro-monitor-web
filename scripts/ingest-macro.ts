// Coleta indicadores macroeconômicos e grava no SQLite.
// Roda junto da coleta completa ou sozinho: node scripts/ingest-macro.ts
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { DB_PATH } from "./config.ts";

async function getJson<T>(url: string, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 1500 * attempt));
    }
  }
  throw new Error(`Falha ao consultar ${url}: ${String(lastError)}`);
}

const formatBr = (date: Date) =>
  `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
const toIso = (br: string) => br.split("/").reverse().join("-");

// Séries do SGS (Banco Central): códigos documentados em dadosabertos.bcb.gov.br
// usd_month (3698) é a média mensal do dólar, usada para cruzar com a safra; pede mais anos de histórico.
const SGS = { ipca_month: 433, ipca_12m: 13522, unemployment: 24369, ibc_br: 24364, usd_month: 3698 } as const;
const YEARS_BACK = 5;
const YEARS_BACK_LONG = 7;

// Fontes opcionais não derrubam a coleta inteira: o site mostra o que estiver disponível.
async function optional(label: string, task: () => Promise<number>) {
  try {
    console.log(`${label}: ${await task()} registros`);
  } catch (error) {
    console.warn(`${label}: ignorado (${String(error)})`);
  }
}

export async function ingestMacro(db: DatabaseSync) {
  db.exec(readFileSync("db/macro.sql", "utf8"));
  const insertSeries = db.prepare("INSERT OR REPLACE INTO macro_series (series, date, value) VALUES (?, ?, ?)");
  const startFor = (years: number) => {
    const date = new Date();
    date.setFullYear(date.getFullYear() - years);
    return date;
  };

  for (const [series, code] of Object.entries(SGS)) {
    await optional(`SGS ${series}`, async () => {
      const rows = await getJson<{ data: string; valor: string }[]>(
        `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${code}/dados?formato=json&dataInicial=${formatBr(startFor(series === "usd_month" ? YEARS_BACK_LONG : YEARS_BACK))}&dataFinal=${formatBr(new Date())}`,
      );
      for (const row of rows) insertSeries.run(series, toIso(row.data), Number(row.valor));
      return rows.length;
    });
  }

  // PIB trimestral: variação contra o mesmo trimestre do ano anterior (SIDRA, tabela 5932).
  await optional("PIB trimestral", async () => {
    const rows = await getJson<{ V: string; D4C: string }[]>(
      "https://apisidra.ibge.gov.br/values/t/5932/n1/all/v/6561/c11255/90707/p/last%2016?formato=json",
    );
    for (const row of rows.slice(1)) {
      // D4C vem como AAAAQQ, com QQ = 01..04 do trimestre.
      const year = row.D4C.slice(0, 4);
      const month = String((Number(row.D4C.slice(4)) - 1) * 3 + 1).padStart(2, "0");
      insertSeries.run("gdp_yoy", `${year}-${month}-01`, Number(row.V));
    }
    return rows.length - 1;
  });

  // Balança comercial mensal (Comex Stat, MDIC): exportações e importações em US$ FOB.
  await optional("Comex Stat", async () => {
    const year = new Date().getFullYear();
    let count = 0;
    for (const [series, typeForm] of [["exports", 1], ["imports", 2]] as const) {
      const filter = {
        yearStart: String(year - 2),
        yearEnd: String(year),
        typeForm,
        typeOrder: 1,
        filterList: [],
        filterArray: [],
        detailDatabase: [],
        monthDetail: true,
        metricFOB: true,
        metricKG: false,
        metricStatistic: false,
        monthStart: "01",
        monthEnd: "12",
      };
      const data = await getJson<{ data: { list: { coAno: string; coMes: string; vlFob: string }[] } }>(
        `https://api-comexstat.mdic.gov.br/general?filter=${encodeURIComponent(JSON.stringify(filter))}`,
      );
      for (const row of data.data.list) {
        insertSeries.run(series, `${row.coAno}-${row.coMes}-01`, Number(row.vlFob));
        count++;
      }
    }
    return count;
  });

  // Expectativas do Focus: pega a data de divulgação mais recente e os próximos três anos.
  await optional("Focus", async () => {
    const base = "https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativasMercadoAnuais";
    const latest = await getJson<{ value: { Data: string }[] }>(
      `${base}?$top=1&$filter=${encodeURIComponent("Indicador eq 'IPCA'")}&$orderby=Data%20desc&$format=json`,
    );
    const asOf = latest.value[0].Data;
    const year = Number(asOf.slice(0, 4));
    const names = { IPCA: "ipca", "PIB Total": "gdp", Selic: "selic", Câmbio: "usd" } as const;
    const insert = db.prepare("INSERT OR REPLACE INTO expectation (indicator, year, median, as_of) VALUES (?, ?, ?, ?)");
    let count = 0;
    for (let target = year; target <= year + 2; target++) {
      const filter = `Data eq '${asOf}' and DataReferencia eq '${target}' and baseCalculo eq 0`;
      const data = await getJson<{ value: { Indicador: string; Mediana: number }[] }>(
        `${base}?$top=60&$filter=${encodeURIComponent(filter)}&$format=json`,
      );
      for (const row of data.value) {
        const indicator = names[row.Indicador as keyof typeof names];
        if (indicator) {
          insert.run(indicator, target, row.Mediana, asOf);
          count++;
        }
      }
    }
    return count;
  });
}

// Execução direta: atualiza só a parte macro de um banco já existente.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = new DatabaseSync(DB_PATH);
  await ingestMacro(db);
  db.close();
  console.log("Coleta macro concluída.");
}
