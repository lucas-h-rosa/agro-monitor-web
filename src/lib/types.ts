export type Species = "cattle" | "swine" | "poultry";
export type Product = "soybean" | "corn" | "wheat" | "beans";
export type Metric = Species | Product;

export type PerCapita = { species: Species; id: number; name: string; uf: string; value: number; heads: number; people: number };

export type Scope = {
  municipalityCount: number;
  population: number;
  herdByYear: { year: number; species: Species; total: number }[];
  cropByYear: { year: number; product: Product; tons: number; area: number }[];
  topHerd: { species: Species; id: number; name: string; uf: string; value: number }[];
  topCrop: { product: Product; id: number; name: string; uf: string; value: number }[];
  topPerCapita: PerCapita[];
};

export type RainRow = { city: string; uf: string; past: number; forecast: number };

export type StateRow = { uf: string; id: number; name: string; region: string; population: number } & Record<Metric, number>;

type Meta = { updatedAt: string; populationYear: number; latestHerdYear: number; latestCropYear: number };

export type National = Meta &
  Scope & {
    states: StateRow[];
    usd: { date: string; value: number; change30d: number };
    selic: { date: string; value: number; change30d: number };
    rainSummary: RainRow[];
  };

export type StateSummary = Meta & Scope & { state: { uf: string; name: string; region: string }; rainSummary: RainRow[] };

export type MapData = { width: number; height: number; paths: Record<string, string> };

// Linha do índice de municípios: id, nome, UF, o valor mais recente de cada indicador e, por último, a população.
export type IndexRow = [number, string, string, ...(number | null)[]];

export type MunicipalityDetail = {
  id: number;
  name: string;
  microregion: string;
  uf: string;
  state: string;
  population: number | null;
  livestock: { year: number; species: Species; heads: number }[];
  crops: { year: number; product: Product; tons: number | null; area: number | null }[];
};

export type WeatherDay = {
  city: string;
  uf: string;
  date: string;
  temp_max: number;
  temp_min: number;
  rain_mm: number;
  is_forecast: number;
};

export type MarketPoint = { series: "usd" | "selic"; date: string; value: number };

export type MacroSeriesName = "ipca_month" | "ipca_12m" | "unemployment" | "ibc_br" | "gdp_yoy" | "exports" | "imports" | "usd_month";
export type MacroData = {
  series: { series: MacroSeriesName; date: string; value: number }[];
  expectations: { indicator: "ipca" | "gdp" | "selic" | "usd"; year: number; median: number; as_of: string }[];
};
