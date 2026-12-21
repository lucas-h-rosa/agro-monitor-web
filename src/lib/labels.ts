import type { Product, Species } from "./types";

export const speciesLabel: Record<Species, string> = {
  cattle: "Bovinos",
  swine: "Suínos",
  poultry: "Galináceos",
};

export const productLabel: Record<Product, string> = {
  soybean: "Soja",
  corn: "Milho",
  wheat: "Trigo",
  beans: "Feijão",
};

const number = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
const decimal = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

export const formatNumber = (value: number) => number.format(value);
export const formatDecimal = (value: number) => decimal.format(value);

// Abrevia números grandes: 102.994.667 -> "103 mi"
export function formatCompact(value: number) {
  if (value >= 1_000_000_000) return `${decimal.format(value / 1_000_000_000)} bi`;
  if (value >= 1_000_000) return `${decimal.format(value / 1_000_000)} mi`;
  if (value >= 1_000) return `${decimal.format(value / 1_000)} mil`;
  return number.format(value);
}

export const formatPercent = (value: number) => `${value > 0 ? "+" : ""}${decimal.format(value)}%`;

export const formatDate = (iso: string) => {
  const [year, month, day] = iso.slice(0, 10).split("-");
  return `${day}/${month}/${year}`;
};

export const metricLabel: Record<string, string> = { ...speciesLabel, ...productLabel };
// Cabeças para rebanhos, toneladas para lavouras.
export const metricUnit = (metric: string) => (metric in speciesLabel ? "cabeças" : "toneladas");

// "2026-11-01" -> "11/2026"
export const formatMonth = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
// "2026-07-01" -> "3T 2026"
export const formatQuarter = (iso: string) => `${Math.floor((Number(iso.slice(5, 7)) - 1) / 3) + 1}T ${iso.slice(0, 4)}`;
export const formatUsd = (value: number) => `US$ ${formatCompact(value)}`;

// Indicadores "por habitante": animais divididos pela população estimada do município ou estado.
export const perCapitaLabel: Record<string, string> = {
  poultry_pc: "Galináceos por habitante",
  swine_pc: "Suínos por habitante",
  cattle_pc: "Bovinos por habitante",
};
export const formatRatio = (value: number) => (value >= 10 ? number.format(value) : decimal.format(value));
