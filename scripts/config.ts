// Configuração compartilhada pelos scripts de coleta e exportação.

export const DB_PATH = "data/agro.db";
export const OUT_DIR = "src/data/generated";
export const PUBLIC_DIR = "public/data";

export const SPECIES = {
  2670: "cattle",
  32794: "swine",
  32796: "poultry",
} as const;

// Códigos dos produtos na tabela 1612 do IBGE.
export const PRODUCT_CODES = {
  2713: "soybean",
  2711: "corn",
  2716: "wheat",
  2702: "beans",
} as const;

// Cidades do clima: capitais mais Chapecó. Coordenadas aproximadas; a Open-Meteo usa a grade mais próxima.
export const CITIES = [
  { name: "Rio Branco", uf: "AC", lat: -9.97, lon: -67.81 },
  { name: "Maceió", uf: "AL", lat: -9.67, lon: -35.74 },
  { name: "Macapá", uf: "AP", lat: 0.03, lon: -51.07 },
  { name: "Manaus", uf: "AM", lat: -3.12, lon: -60.02 },
  { name: "Salvador", uf: "BA", lat: -12.97, lon: -38.5 },
  { name: "Fortaleza", uf: "CE", lat: -3.73, lon: -38.53 },
  { name: "Brasília", uf: "DF", lat: -15.79, lon: -47.88 },
  { name: "Vitória", uf: "ES", lat: -20.32, lon: -40.34 },
  { name: "Goiânia", uf: "GO", lat: -16.68, lon: -49.25 },
  { name: "São Luís", uf: "MA", lat: -2.53, lon: -44.3 },
  { name: "Cuiabá", uf: "MT", lat: -15.6, lon: -56.1 },
  { name: "Campo Grande", uf: "MS", lat: -20.47, lon: -54.62 },
  { name: "Belo Horizonte", uf: "MG", lat: -19.92, lon: -43.94 },
  { name: "Belém", uf: "PA", lat: -1.46, lon: -48.5 },
  { name: "João Pessoa", uf: "PB", lat: -7.12, lon: -34.86 },
  { name: "Curitiba", uf: "PR", lat: -25.43, lon: -49.27 },
  { name: "Recife", uf: "PE", lat: -8.05, lon: -34.88 },
  { name: "Teresina", uf: "PI", lat: -5.09, lon: -42.8 },
  { name: "Rio de Janeiro", uf: "RJ", lat: -22.91, lon: -43.17 },
  { name: "Natal", uf: "RN", lat: -5.79, lon: -35.21 },
  { name: "Porto Alegre", uf: "RS", lat: -30.03, lon: -51.23 },
  { name: "Porto Velho", uf: "RO", lat: -8.76, lon: -63.9 },
  { name: "Boa Vista", uf: "RR", lat: 2.82, lon: -60.67 },
  { name: "Florianópolis", uf: "SC", lat: -27.6, lon: -48.55 },
  { name: "Chapecó", uf: "SC", lat: -27.1, lon: -52.62 },
  { name: "São Paulo", uf: "SP", lat: -23.55, lon: -46.63 },
  { name: "Aracaju", uf: "SE", lat: -10.91, lon: -37.07 },
  { name: "Palmas", uf: "TO", lat: -10.18, lon: -48.33 },
];
