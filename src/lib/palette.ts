// Cores das séries dos gráficos: legíveis sobre o papel claro e distinguíveis entre si.
export const series = {
  moss: "#1f5c3a",
  ochre: "#b4730f",
  blue: "#2b5c8a",
  plum: "#8a3a62",
};

export const speciesColor = { poultry: series.moss, swine: series.ochre, cattle: series.blue } as const;
export const productColors = [series.moss, series.ochre, series.blue, series.plum];
