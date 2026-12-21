-- Esquema do banco local (SQLite). Os dados vêm de APIs públicas e são
-- recriados a cada atualização (npm run data:refresh).

CREATE TABLE state (
  id     INTEGER PRIMARY KEY,        -- código IBGE da UF
  uf     TEXT NOT NULL UNIQUE,       -- sigla, por exemplo SC
  name   TEXT NOT NULL,
  region TEXT NOT NULL               -- grande região (Sul, Sudeste...)
);

CREATE TABLE municipality (
  id          INTEGER PRIMARY KEY,   -- código IBGE do município
  name        TEXT NOT NULL,
  microregion TEXT NOT NULL,
  state_id    INTEGER NOT NULL REFERENCES state(id),
  population  INTEGER                -- estimativa populacional do IBGE (ano em meta.population_year)
);

-- Efetivo de rebanhos por município e ano (Pesquisa da Pecuária Municipal).
CREATE TABLE livestock (
  municipality_id INTEGER NOT NULL REFERENCES municipality(id),
  year            INTEGER NOT NULL,
  species         TEXT NOT NULL CHECK (species IN ('cattle', 'swine', 'poultry')),
  heads           INTEGER NOT NULL,
  PRIMARY KEY (municipality_id, year, species)
);

-- Produção agrícola por município e ano (Produção Agrícola Municipal).
CREATE TABLE crop (
  municipality_id   INTEGER NOT NULL REFERENCES municipality(id),
  year              INTEGER NOT NULL,
  product           TEXT NOT NULL CHECK (product IN ('soybean', 'corn', 'wheat', 'beans')),
  produced_tons     REAL,
  harvested_area_ha REAL,
  PRIMARY KEY (municipality_id, year, product)
);

-- Clima diário por cidade (capitais e Chapecó): histórico recente e previsão.
CREATE TABLE weather_daily (
  city        TEXT NOT NULL,
  uf          TEXT NOT NULL,
  date        TEXT NOT NULL,         -- AAAA-MM-DD
  temp_max    REAL,
  temp_min    REAL,
  rain_mm     REAL,
  is_forecast INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (city, date)
);

-- Séries do Banco Central: dólar (venda) e meta Selic.
CREATE TABLE fx_rate (
  series TEXT NOT NULL CHECK (series IN ('usd', 'selic')),
  date   TEXT NOT NULL,
  value  REAL NOT NULL,
  PRIMARY KEY (series, date)
);

CREATE TABLE meta (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX idx_livestock_year ON livestock (year, species);
CREATE INDEX idx_crop_year ON crop (year, product);

CREATE INDEX idx_municipality_state ON municipality (state_id);
