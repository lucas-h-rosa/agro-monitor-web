// Lê o banco SQLite e gera JSONs estáticos que o site consome.
// Uso: node scripts/export.ts
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, writeFileSync } from "node:fs";
import { DB_PATH, OUT_DIR } from "./config.ts";

const db = new DatabaseSync(DB_PATH, { readOnly: true });
const all = <T>(sql: string, ...params: (string | number)[]) => db.prepare(sql).all(...params) as T[];
const one = <T>(sql: string, ...params: (string | number)[]) => db.prepare(sql).get(...params) as T | undefined;
const write = (name: string, data: unknown) => writeFileSync(`${OUT_DIR}/${name}.json`, JSON.stringify(data));

mkdirSync(OUT_DIR, { recursive: true });

const latestHerdYear = one<{ y: number }>("SELECT MAX(year) AS y FROM livestock")!.y;
const latestCropYear = one<{ y: number }>("SELECT MAX(year) AS y FROM crop WHERE product = 'soybean'")!.y;

// Totais regionais por ano
const herdByYear = all<{ year: number; species: string; total: number }>(
  "SELECT year, species, SUM(heads) AS total FROM livestock GROUP BY year, species ORDER BY year",
);
const cropByYear = all<{ year: number; product: string; tons: number; area: number }>(
  `SELECT year, product, SUM(produced_tons) AS tons, SUM(harvested_area_ha) AS area
   FROM crop GROUP BY year, product ORDER BY year`,
);

// Ranking dos municípios no ano mais recente
const topHerd = all<{ species: string; id: number; name: string; value: number }>(
  `SELECT species, id, name, value FROM (
     SELECT l.species, m.id, m.name, l.heads AS value,
            ROW_NUMBER() OVER (PARTITION BY l.species ORDER BY l.heads DESC) AS rank
     FROM livestock l JOIN municipality m ON m.id = l.municipality_id
     WHERE l.year = ?
   ) WHERE rank <= 10 ORDER BY species, value DESC`,
  latestHerdYear,
);
const topCrop = all<{ product: string; id: number; name: string; value: number }>(
  `SELECT product, id, name, value FROM (
     SELECT c.product, m.id, m.name, c.produced_tons AS value,
            ROW_NUMBER() OVER (PARTITION BY c.product ORDER BY c.produced_tons DESC) AS rank
     FROM crop c JOIN municipality m ON m.id = c.municipality_id
     WHERE c.year = ? AND c.produced_tons IS NOT NULL
   ) WHERE rank <= 10 ORDER BY product, value DESC`,
  latestCropYear,
);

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

// Clima: chuva dos últimos 30 dias e prevista para os próximos 7
const today = new Date().toISOString().slice(0, 10);
const rainSummary = all<{ city: string; past: number; forecast: number }>(
  `SELECT city,
          ROUND(SUM(CASE WHEN is_forecast = 0 THEN rain_mm ELSE 0 END), 1) AS past,
          ROUND(SUM(CASE WHEN is_forecast = 1 THEN rain_mm ELSE 0 END), 1) AS forecast
   FROM weather_daily WHERE date <= date(?, '+7 day') GROUP BY city ORDER BY city`,
  today,
);

write("overview", {
  updatedAt: one<{ value: string }>("SELECT value FROM meta WHERE key = 'updated_at'")!.value,
  latestHerdYear,
  latestCropYear,
  municipalityCount: one<{ n: number }>("SELECT COUNT(*) AS n FROM municipality")!.n,
  herdByYear,
  cropByYear,
  topHerd,
  topCrop,
  usd: rateSummary("usd"),
  selic: rateSummary("selic"),
  rainSummary,
});

// Dados completos por município (páginas de detalhe e tabela de ranking)
const municipalities = all<{ id: number; name: string; microregion: string }>(
  "SELECT id, name, microregion FROM municipality ORDER BY name",
);
const herds = all<{ municipality_id: number; year: number; species: string; heads: number }>(
  "SELECT municipality_id, year, species, heads FROM livestock ORDER BY year",
);
const crops = all<{ municipality_id: number; year: number; product: string; produced_tons: number | null; harvested_area_ha: number | null }>(
  "SELECT municipality_id, year, product, produced_tons, harvested_area_ha FROM crop ORDER BY year",
);
write(
  "municipalities",
  municipalities.map((municipality) => ({
    ...municipality,
    livestock: herds
      .filter((row) => row.municipality_id === municipality.id)
      .map(({ year, species, heads }) => ({ year, species, heads })),
    crops: crops
      .filter((row) => row.municipality_id === municipality.id)
      .map(({ year, product, produced_tons, harvested_area_ha }) => ({
        year,
        product,
        tons: produced_tons,
        area: harvested_area_ha,
      })),
  })),
);

write(
  "weather",
  all<{ city: string; date: string; temp_max: number; temp_min: number; rain_mm: number; is_forecast: number }>(
    "SELECT city, date, temp_max, temp_min, rain_mm, is_forecast FROM weather_daily ORDER BY city, date",
  ),
);
write(
  "market",
  all<{ series: string; date: string; value: number }>("SELECT series, date, value FROM fx_rate ORDER BY series, date"),
);

db.close();
console.log("JSONs gerados em", OUT_DIR);
