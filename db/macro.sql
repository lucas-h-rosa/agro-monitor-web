-- Indicadores macroeconômicos nacionais (Banco Central, IBGE e MDIC).
-- Recriadas a cada coleta, separadas do esquema agro para rodarem sozinhas.
DROP TABLE IF EXISTS macro_series;
DROP TABLE IF EXISTS expectation;

CREATE TABLE macro_series (
  series TEXT NOT NULL CHECK (series IN ('ipca_month', 'ipca_12m', 'unemployment', 'ibc_br', 'gdp_yoy', 'exports', 'imports', 'usd_month')),
  date   TEXT NOT NULL,              -- AAAA-MM-DD (primeiro dia do período)
  value  REAL NOT NULL,
  PRIMARY KEY (series, date)
);

-- Expectativas do mercado (boletim Focus), mediana por indicador e ano de referência.
CREATE TABLE expectation (
  indicator TEXT NOT NULL CHECK (indicator IN ('ipca', 'gdp', 'selic', 'usd')),
  year      INTEGER NOT NULL,
  median    REAL NOT NULL,
  as_of     TEXT NOT NULL,
  PRIMARY KEY (indicator, year)
);
