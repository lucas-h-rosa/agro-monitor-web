// Coleta dados reais de APIs públicas e grava em um banco SQLite local.
// Uso: node scripts/ingest.ts
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { CITIES, DB_PATH, PRODUCT_CODES, SPECIES } from "./config.ts";
import { ingestMacro } from "./ingest-macro.ts";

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

// A SIDRA devolve "-", "..." ou "X" quando o dado não existe ou é sigiloso.
const toNumber = (value: string): number | null => {
  const parsed = Number(value);
  return Number.isFinite(parsed) && /^-?\d/.test(value) ? parsed : null;
};

type SidraRow = { V: string; D1C: string; D2C: string; D3C: string; D4C: string };

rmSync(DB_PATH, { force: true });
mkdirSync("data", { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec(readFileSync("db/schema.sql", "utf8"));

// 1) Estados e municípios do Brasil (IBGE Localidades)
type IbgeState = { id: number; sigla: string; nome: string; regiao: { nome: string } };
const states = await getJson<IbgeState[]>("https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome");
const insertState = db.prepare("INSERT INTO state (id, uf, name, region) VALUES (?, ?, ?, ?)");
for (const state of states) insertState.run(state.id, state.sigla, state.nome, state.regiao.nome);

type IbgeCity = { id: number; nome: string; microrregiao: { nome: string; mesorregiao: { UF: { id: number } } } | null };
const cities = await getJson<IbgeCity[]>("https://servicodados.ibge.gov.br/api/v1/localidades/municipios");
const insertCity = db.prepare("INSERT INTO municipality (id, name, microregion, state_id) VALUES (?, ?, ?, ?)");
for (const city of cities) {
  // Alguns municípios novos não têm microrregião no cadastro; o código da UF sempre vem nos 2 primeiros dígitos.
  insertCity.run(city.id, city.nome, city.microrregiao?.nome ?? "Sem microrregião", Number(String(city.id).slice(0, 2)));
}
console.log(`Estados: ${states.length}, municípios: ${cities.length}`);

// 2) Rebanhos (SIDRA, tabela 3939) e 3) lavouras temporárias (SIDRA, tabela 1612), uma UF por vez
// para ficar abaixo do limite de 100 mil valores por consulta.
const insertHerd = db.prepare(
  "INSERT OR REPLACE INTO livestock (municipality_id, year, species, heads) VALUES (?, ?, ?, ?)",
);
const insertCrop = db.prepare(
  "INSERT OR REPLACE INTO crop (municipality_id, year, product, produced_tons, harvested_area_ha) VALUES (?, ?, ?, ?, ?)",
);
let herdCount = 0;
let cropCount = 0;
for (const state of states) {
  const herdRows = await getJson<SidraRow[]>(
    `https://apisidra.ibge.gov.br/values/t/3939/n6/in%20n3%20${state.id}/v/105/c79/${Object.keys(SPECIES).join(",")}/p/last%206?formato=json`,
  );
  for (const row of herdRows.slice(1)) {
    const heads = toNumber(row.V);
    const species = SPECIES[Number(row.D3C) as keyof typeof SPECIES];
    if (heads === null || !species) continue;
    insertHerd.run(Number(row.D1C), Number(row.D4C), species, heads);
    herdCount++;
  }

  // 214 = produção em toneladas, 216 = área colhida em hectares
  const cropRows = await getJson<SidraRow[]>(
    `https://apisidra.ibge.gov.br/values/t/1612/n6/in%20n3%20${state.id}/v/214,216/c81/${Object.keys(PRODUCT_CODES).join(",")}/p/last%206?formato=json`,
  );
  const cropMap = new Map<string, { tons: number | null; area: number | null }>();
  for (const row of cropRows.slice(1)) {
    const product = PRODUCT_CODES[Number(row.D3C) as keyof typeof PRODUCT_CODES];
    const value = toNumber(row.V);
    if (!product || value === null) continue;
    const key = `${row.D1C}|${row.D4C}|${product}`;
    const entry = cropMap.get(key) ?? { tons: null, area: null };
    if (row.D2C === "214") entry.tons = value;
    if (row.D2C === "216") entry.area = value;
    cropMap.set(key, entry);
  }
  for (const [key, entry] of cropMap) {
    const [municipality, year, product] = key.split("|");
    insertCrop.run(Number(municipality), Number(year), product, entry.tons, entry.area);
    cropCount++;
  }
  console.log(`${state.sigla}: ok`);
}
console.log(`Rebanhos: ${herdCount} registros, lavouras: ${cropCount} registros`);

// 4) Clima (Open-Meteo): 30 dias de histórico + 7 de previsão, todas as cidades em uma consulta
type Weather = {
  daily: { time: string[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_sum: number[] };
};
const insertWeather = db.prepare(
  "INSERT OR REPLACE INTO weather_daily (city, uf, date, temp_max, temp_min, rain_mm, is_forecast) VALUES (?, ?, ?, ?, ?, ?, ?)",
);
const today = new Date().toISOString().slice(0, 10);
const forecasts = await getJson<Weather[]>(
  `https://api.open-meteo.com/v1/forecast?latitude=${CITIES.map((city) => city.lat).join(",")}` +
    `&longitude=${CITIES.map((city) => city.lon).join(",")}` +
    `&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=America%2FSao_Paulo&past_days=30&forecast_days=7`,
);
CITIES.forEach((city, cityIndex) => {
  const data = forecasts[cityIndex];
  data.daily.time.forEach((date, index) => {
    insertWeather.run(
      city.name,
      city.uf,
      date,
      data.daily.temperature_2m_max[index],
      data.daily.temperature_2m_min[index],
      data.daily.precipitation_sum[index],
      date > today ? 1 : 0,
    );
  });
});
console.log(`Clima: ${CITIES.length} cidades`);

// 4b) Mapa do Brasil por estado (malha do IBGE), convertido em caminhos SVG
type Geometry = { type: "Polygon" | "MultiPolygon"; coordinates: number[][][] | number[][][][] };
const mesh = await getJson<{ features: { properties: { codarea: string }; geometry: Geometry }[] }>(
  "https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo%2Bjson&qualidade=minima&intrarregiao=UF",
);
const LON_MIN = -74;
const LAT_MAX = 5.3;
const SCALE = 14; // pixels por grau
const project = ([lon, lat]: number[]) => `${((lon - LON_MIN) * SCALE).toFixed(1)} ${((LAT_MAX - lat) * SCALE).toFixed(1)}`;
const mapPaths: Record<string, string> = {};
for (const feature of mesh.features) {
  const polygons = (feature.geometry.type === "Polygon"
    ? [feature.geometry.coordinates]
    : feature.geometry.coordinates) as number[][][][];
  mapPaths[feature.properties.codarea] = polygons
    .map((polygon) => polygon.map((ring) => `M${ring.map(project).join("L")}Z`).join(""))
    .join("");
}
db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run(
  "map",
  JSON.stringify({ width: Math.round(40 * SCALE), height: Math.round(39.6 * SCALE), paths: mapPaths }),
);

// 5) Dólar (série 1) e meta Selic (série 432) no Banco Central
type Sgs = { data: string; valor: string }[];
const insertRate = db.prepare("INSERT OR REPLACE INTO fx_rate (series, date, value) VALUES (?, ?, ?)");
const toIso = (br: string) => br.split("/").reverse().join("-");
const formatBr = (date: Date) =>
  `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}/${date.getFullYear()}`;
const start = new Date();
start.setFullYear(start.getFullYear() - 1);
for (const [series, code] of [["usd", 1], ["selic", 432]] as const) {
  // A série aceita no máximo 10 anos por consulta; pedimos o último ano.
  const rows = await getJson<Sgs>(
    `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${code}/dados?formato=json&dataInicial=${formatBr(start)}&dataFinal=${formatBr(new Date())}`,
  );
  for (const row of rows) insertRate.run(series, toIso(row.data), Number(row.valor));
  console.log(`Banco Central ${series}: ${rows.length} pontos`);
}

// 6) Macroeconomia nacional (IPCA, desemprego, PIB, balança comercial, Focus)
await ingestMacro(db);

db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run("updated_at", new Date().toISOString());
db.close();
console.log("Coleta concluída.");
