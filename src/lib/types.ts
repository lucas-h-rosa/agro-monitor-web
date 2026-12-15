export type Species = "cattle" | "swine" | "poultry";
export type Product = "soybean" | "corn" | "wheat" | "beans";

export type Overview = {
  updatedAt: string;
  latestHerdYear: number;
  latestCropYear: number;
  municipalityCount: number;
  herdByYear: { year: number; species: Species; total: number }[];
  cropByYear: { year: number; product: Product; tons: number; area: number }[];
  topHerd: { species: Species; id: number; name: string; value: number }[];
  topCrop: { product: Product; id: number; name: string; value: number }[];
  usd: { date: string; value: number; change30d: number };
  selic: { date: string; value: number; change30d: number };
  rainSummary: { city: string; past: number; forecast: number }[];
};

export type Municipality = {
  id: number;
  name: string;
  microregion: string;
  livestock: { year: number; species: Species; heads: number }[];
  crops: { year: number; product: Product; tons: number | null; area: number | null }[];
};

export type WeatherDay = {
  city: string;
  date: string;
  temp_max: number;
  temp_min: number;
  rain_mm: number;
  is_forecast: number;
};

export type MarketPoint = { series: "usd" | "selic"; date: string; value: number };
