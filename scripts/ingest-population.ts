// Coleta a população estimada de cada município (IBGE, SIDRA tabela 6579).
// Roda junto da coleta completa ou sozinho: node scripts/ingest-population.ts
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { DB_PATH } from "./config.ts";
import { getJson } from "./http.ts";

type SidraRow = { V: string; D1C: string; D3C: string };

export async function ingestPopulation(db: DatabaseSync) {
  // Bancos criados antes desta coluna existir ganham a coluna sem perder dados.
  try {
    db.exec("ALTER TABLE municipality ADD COLUMN population INTEGER");
  } catch {
    // a coluna já existe
  }
  const update = db.prepare("UPDATE municipality SET population = ? WHERE id = ?");
  const states = db.prepare("SELECT id FROM state ORDER BY id").all() as { id: number }[];
  let count = 0;
  let year = "";
  for (const state of states) {
    const rows = await getJson<SidraRow[]>(
      `https://apisidra.ibge.gov.br/values/t/6579/n6/in%20n3%20${state.id}/v/9324/p/last%201?formato=json`,
    );
    for (const row of rows.slice(1)) {
      const people = Number(row.V);
      if (!Number.isFinite(people)) continue;
      update.run(people, Number(row.D1C));
      year = row.D3C;
      count++;
    }
  }
  db.prepare("INSERT OR REPLACE INTO meta (key, value) VALUES (?, ?)").run("population_year", year);
  console.log(`População: ${count} municípios (${year})`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const db = new DatabaseSync(DB_PATH);
  await ingestPopulation(db);
  db.close();
}
