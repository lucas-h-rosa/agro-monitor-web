import overviewJson from "@/data/generated/overview.json";
import municipalitiesJson from "@/data/generated/municipalities.json";
import weatherJson from "@/data/generated/weather.json";
import marketJson from "@/data/generated/market.json";
import type { MarketPoint, Municipality, Overview, WeatherDay } from "./types";

// Os JSONs vêm do banco local (npm run data:refresh) e são fixados no build.
export const overview = overviewJson as Overview;
export const municipalities = municipalitiesJson as Municipality[];
export const weather = weatherJson as WeatherDay[];
export const market = marketJson as MarketPoint[];

export const getMunicipality = (id: number) => municipalities.find((item) => item.id === id);
