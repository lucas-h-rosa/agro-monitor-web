// Lê o banco SQLite e gera os JSONs que o site consome.
// Uso: node scripts/export.ts
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { DB_PATH, OUT_DIR, PUBLIC_DIR } from "./config.ts";

const db = new DatabaseSync(DB_PATH, { readOnly: true });
const all = <T>(sql: string, ...params: (string | number)[]) => db.prepare(sql).all(...params) as T[];
const one = <T>(sql: string, ...params: (string | number)[]) => db.prepare(sql).get(...params) as T | undefined;

rmSync(OUT_DIR, { recursive: true, force: true });
rmSync(PUBLIC_DIR, { recursive: true, force: true });
mkdirSync(`${OUT_DIR}/states`, { recursive: true });
mkdirSync(`${PUBLIC_DIR}/m`, { recursive: true });
const writeOut = (name: string, data: unknown) => writeFileSync(`${OUT_DIR}/${name}.json`, JSON.stringify(data));
const writePublic = (name: string, data: unknown) => writeFileSync(`${PUBLIC_DIR}/${name}.json`, JSON.stringify(data));

const latestHerdYear = one<{ y: number }>("SELECT MAX(year) AS y FROM livestock")!.y;
const latestCropYear = one<{ y: number }>("SELECT MAX(year) AS y FROM crop WHERE product = 'soybean'")!.y;

// Resumo de um recorte: o Brasil inteiro (uf = null) ou um estado.
// O filtro entra como cláusula SQL fixa e o valor segue como parâmetro.
function summarize(uf: string | null) {
  const scope = uf ? "AND s.uf = ?" : "";
  const params = uf ? [uf] : [];
  const join = "JOIN municipality m ON m.id = x.municipality_id JOIN state s ON s.id = m.state_id";

  const herdByYear = all<{ year: number; species: string; total: number }>(
    `SELECT x.year, x.species, SUM(x.heads) AS total FROM livestock x ${join} WHERE 1 = 1 ${scope}
     GROUP BY x.year, x.species ORDER BY x.year`,
    ...params,
  );
  const cropByYear = all<{ year: number; product: string; tons: number; area: number }>(
    `SELECT x.year, x.product, SUM(x.produced_tons) AS tons, SUM(x.harvested_area_ha) AS area
     FROM crop x ${join} WHERE 1 = 1 ${scope} GROUP BY x.year, x.product ORDER BY x.year`,
    ...params,
  );
  const topHerd = all<{ species: string; id: number; name: string; uf: string; value: number }>(
    `SELECT species, id, name, uf, value FROM (
       SELECT x.species, m.id, m.name, s.uf, x.heads AS value,
              ROW_NUMBER() OVER (PARTITION BY x.species ORDER BY x.heads DESC) AS rank
       FROM livestock x ${join} WHERE x.year = ? ${scope}
     ) WHERE rank <= 10 ORDER BY species, value DESC`,
    latestHerdYear,
    ...params,
  );
  const topCrop = all<{ product: string; id: number; name: string; uf: string; value: number }>(
    `SELECT product, id, name, uf, value FROM (
       SELECT x.product, m.id, m.name, s.uf, x.produced_tons AS value,
              ROW_NUMBER() OVER (PARTITION BY x.product ORDER BY x.produced_tons DESC) AS rank
       FROM crop x ${join} WHERE x.year = ? AND x.produced_tons IS NOT NULL ${scope}
     ) WHERE rank <= 10 ORDER BY product, value DESC`,
    latestCropYear,
    ...params,
  );
  // Proporção de animais por habitante; municípios com menos de 5 mil pessoas ficam de fora para o ranking não virar curiosidade de vila.
  const topPerCapita = all<{ species: string; id: number; name: string; uf: string; value: number; heads: number; people: number }>(
    `SELECT species, id, name, uf, value, heads, people FROM (
       SELECT x.species, m.id, m.name, s.uf, x.heads * 1.0 / m.population AS value, x.heads AS heads, m.population AS people,
              ROW_NUMBER() OVER (PARTITION BY x.species ORDER BY x.heads * 1.0 / m.population DESC) AS rank
       FROM livestock x ${join} WHERE x.year = ? AND m.population >= 5000 ${scope}
     ) WHERE rank <= 8 ORDER BY species, value DESC`,
    latestHerdYear,
    ...params,
  );
  const population = one<{ n: number }>(
    `SELECT COALESCE(SUM(m.population), 0) AS n FROM municipality m JOIN state s ON s.id = m.state_id WHERE 1 = 1 ${scope}`,
    ...params,
  )!.n;
  const municipalityCount = one<{ n: number }>(
    `SELECT COUNT(*) AS n FROM municipality m JOIN state s ON s.id = m.state_id WHERE 1 = 1 ${scope}`,
    ...params,
  )!.n;
  return { municipalityCount, population, herdByYear, cropByYear, topHerd, topCrop, topPerCapita };
}

// Mercado: último valor e variação em 30 dias
const rateSummary = (series: string) => {
  const rows = all<{ date: string; value: number }>(
    "SELECT date, value FROM fx_rate WHERE series = ? ORDER BY date DESC LIMIT 31",
    series,
  );
  const latest = rows[0];
  const previous = rows[rows.length - 1];
  return { date: latest.date, value: latest.value, change30d: ((latest.value - previous.value) / previous.value) * 100 };
};

// Clima: chuva dos últimos 30 dias e prevista para os próximos 7, por cidade
const today = new Date().toISOString().slice(0, 10);
const rainSummary = all<{ city: string; uf: string; past: number; forecast: number }>(
  `SELECT city, uf,
          ROUND(SUM(CASE WHEN is_forecast = 0 THEN rain_mm ELSE 0 END), 1) AS past,
          ROUND(SUM(CASE WHEN is_forecast = 1 THEN rain_mm ELSE 0 END), 1) AS forecast
   FROM weather_daily WHERE date <= date(?, '+7 day') GROUP BY city, uf ORDER BY city`,
  today,
);

// Valor mais recente de cada indicador por estado (mapa e ranking de estados)
const stateRows = all<{ uf: string; id: number; name: string; region: string; population: number; poultry: number; swine: number; cattle: number; soybean: number; corn: number; wheat: number; beans: number }>(
  `SELECT s.uf, s.id, s.name, s.region,
     COALESCE((SELECT SUM(m.population) FROM municipality m WHERE m.state_id = s.id), 0) AS population,
     COALESCE((SELECT SUM(l.heads) FROM livestock l JOIN municipality m ON m.id = l.municipality_id WHERE m.state_id = s.id AND l.year = ${latestHerdYear} AND l.species = 'poultry'), 0) AS poultry,
     COALESCE((SELECT SUM(l.heads) FROM livestock l JOIN municipality m ON m.id = l.municipality_id WHERE m.state_id = s.id AND l.year = ${latestHerdYear} AND l.species = 'swine'), 0) AS swine,
     COALESCE((SELECT SUM(l.heads) FROM livestock l JOIN municipality m ON m.id = l.municipality_id WHERE m.state_id = s.id AND l.year = ${latestHerdYear} AND l.species = 'cattle'), 0) AS cattle,
     COALESCE((SELECT SUM(c.produced_tons) FROM crop c JOIN municipality m ON m.id = c.municipality_id WHERE m.state_id = s.id AND c.year = ${latestCropYear} AND c.product = 'soybean'), 0) AS soybean,
     COALESCE((SELECT SUM(c.produced_tons) FROM crop c JOIN municipality m ON m.id = c.municipality_id WHERE m.state_id = s.id AND c.year = ${latestCropYear} AND c.product = 'corn'), 0) AS corn,
     COALESCE((SELECT SUM(c.produced_tons) FROM crop c JOIN municipality m ON m.id = c.municipality_id WHERE m.state_id = s.id AND c.year = ${latestCropYear} AND c.product = 'wheat'), 0) AS wheat,
     COALESCE((SELECT SUM(c.produced_tons) FROM crop c JOIN municipality m ON m.id = c.municipality_id WHERE m.state_id = s.id AND c.year = ${latestCropYear} AND c.product = 'beans'), 0) AS beans
   FROM state s ORDER BY s.name`,
);

const meta = {
  populationYear: Number(one<{ value: string }>("SELECT value FROM meta WHERE key = 'population_year'")?.value ?? 0),
  updatedAt: one<{ value: string }>("SELECT value FROM meta WHERE key = 'updated_at'")!.value,
  latestHerdYear,
  latestCropYear,
};

writeOut("national", {
  ...meta,
  ...summarize(null),
  states: stateRows,
  usd: rateSummary("usd"),
  selic: rateSummary("selic"),
  rainSummary,
});
for (const state of stateRows) {
  writeOut(`states/${state.uf}`, { ...meta, state: { uf: state.uf, name: state.name, region: state.region }, ...summarize(state.uf), rainSummary: rainSummary.filter((row) => row.uf === state.uf) });
}

// Macroeconomia nacional: séries mensais/trimestrais e expectativas do Focus.
writeOut("macro", {
  series: all<{ series: string; date: string; value: number }>("SELECT series, date, value FROM macro_series ORDER BY series, date"),
  expectations: all<{ indicator: string; year: number; median: number; as_of: string }>(
    "SELECT indicator, year, median, as_of FROM expectation ORDER BY indicator, year",
  ),
});

writeOut("map", JSON.parse(one<{ value: string }>("SELECT value FROM meta WHERE key = 'map'")!.value));
writeOut("weather", all("SELECT city, uf, date, temp_max, temp_min, rain_mm, is_forecast FROM weather_daily ORDER BY city, date"));
writeOut("market", all("SELECT series, date, value FROM fx_rate ORDER BY series, date"));

// Índice enxuto de todos os municípios (tabela de ranking carregada no navegador).
// Colunas: id, nome, UF, aves, suínos, bovinos, soja, milho, trigo, feijão, população (null = sem dado).
const index = all<Record<string, number | string | null>>(
  `SELECT m.id, m.name, s.uf,
     (SELECT heads FROM livestock WHERE municipality_id = m.id AND year = ${latestHerdYear} AND species = 'poultry') AS poultry,
     (SELECT heads FROM livestock WHERE municipality_id = m.id AND year = ${latestHerdYear} AND species = 'swine') AS swine,
     (SELECT heads FROM livestock WHERE municipality_id = m.id AND year = ${latestHerdYear} AND species = 'cattle') AS cattle,
     (SELECT produced_tons FROM crop WHERE municipality_id = m.id AND year = ${latestCropYear} AND product = 'soybean') AS soybean,
     (SELECT produced_tons FROM crop WHERE municipality_id = m.id AND year = ${latestCropYear} AND product = 'corn') AS corn,
     (SELECT produced_tons FROM crop WHERE municipality_id = m.id AND year = ${latestCropYear} AND product = 'wheat') AS wheat,
     (SELECT produced_tons FROM crop WHERE municipality_id = m.id AND year = ${latestCropYear} AND product = 'beans') AS beans,
     m.population AS population
   FROM municipality m JOIN state s ON s.id = m.state_id ORDER BY m.name`,
);
writePublic("index", index.map((row) => Object.values(row)));

// Série histórica de cada município, carregada sob demanda na página de detalhe.
const herds = all<{ municipality_id: number; year: number; species: string; heads: number }>(
  "SELECT municipality_id, year, species, heads FROM livestock ORDER BY year",
);
const crops = all<{ municipality_id: number; year: number; product: string; produced_tons: number | null; harvested_area_ha: number | null }>(
  "SELECT municipality_id, year, product, produced_tons, harvested_area_ha FROM crop ORDER BY year",
);
const byMunicipality = <T extends { municipality_id: number }>(rows: T[]) => {
  const map = new Map<number, T[]>();
  for (const row of rows) map.set(row.municipality_id, [...(map.get(row.municipality_id) ?? []), row]);
  return map;
};
const herdMap = byMunicipality(herds);
const cropMap = byMunicipality(crops);
for (const m of all<{ id: number; name: string; microregion: string; uf: string; state: string; population: number | null }>(
  "SELECT m.id, m.name, m.microregion, s.uf, s.name AS state, m.population FROM municipality m JOIN state s ON s.id = m.state_id",
)) {
  writePublic(`m/${m.id}`, {
    ...m,
    livestock: (herdMap.get(m.id) ?? []).map(({ year, species, heads }) => ({ year, species, heads })),
    crops: (cropMap.get(m.id) ?? []).map(({ year, product, produced_tons, harvested_area_ha }) => ({
      year,
      product,
      tons: produced_tons,
      area: harvested_area_ha,
    })),
  });
}

db.close();
console.log("JSONs gerados em", OUT_DIR, "e", PUBLIC_DIR);
