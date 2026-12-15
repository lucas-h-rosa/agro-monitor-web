// Configuração compartilhada pelos scripts de coleta e exportação.

export const DB_PATH = "data/agro.db";
export const OUT_DIR = "src/data/generated";

// Mesorregião "Oeste Catarinense" no IBGE.
export const MESOREGION_ID = 4201;

export const SPECIES = {
  2670: "cattle",
  32794: "swine",
  32796: "poultry",
} as const;

// Nomes dos produtos como o IBGE devolve na tabela 1612.
export const PRODUCTS: Record<string, string> = {
  "Soja (em grão)": "soybean",
  "Milho (em grão)": "corn",
  "Trigo (em grão)": "wheat",
  "Feijão (em grão)": "beans",
};

// Cidades do clima: coordenadas aproximadas; a Open-Meteo usa a grade mais próxima.
export const CITIES = [
  { name: "Chapecó", lat: -27.1, lon: -52.62 },
  { name: "Xanxerê", lat: -26.88, lon: -52.4 },
  { name: "Concórdia", lat: -27.23, lon: -52.03 },
  { name: "Pinhalzinho", lat: -26.85, lon: -52.99 },
  { name: "Maravilha", lat: -26.77, lon: -53.17 },
  { name: "São Miguel do Oeste", lat: -26.73, lon: -53.52 },
];
