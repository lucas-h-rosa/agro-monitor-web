import { readFileSync } from "node:fs";
import { join } from "node:path";
import nationalJson from "@/data/generated/national.json";
import mapJson from "@/data/generated/map.json";
import weatherJson from "@/data/generated/weather.json";
import marketJson from "@/data/generated/market.json";
import macroJson from "@/data/generated/macro.json";
import type { MacroData, MacroSeriesName, MapData, MarketPoint, National, StateSummary, WeatherDay } from "./types";

// Os JSONs vêm do banco local (npm run data:refresh) e são fixados no build.
export const national = nationalJson as National;
export const brazilMap = mapJson as MapData;
export const weather = weatherJson as WeatherDay[];
export const market = marketJson as MarketPoint[];
export const macro = macroJson as MacroData;

// Pontos de uma série macro, em ordem de data.
export const macroSeries = (name: MacroSeriesName) => macro.series.filter((row) => row.series === name);

// Resumo de um estado; lido do disco só em tempo de build (exportação estática).
export function getState(uf: string): StateSummary {
  const file = join(process.cwd(), "src/data/generated/states", `${uf}.json`);
  return JSON.parse(readFileSync(file, "utf8")) as StateSummary;
}
