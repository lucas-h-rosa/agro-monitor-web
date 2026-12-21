// Cliente HTTP compartilhado pelos scripts de coleta.
// O IBGE já devolveu 403 a execuções do GitHub Actions: identificar o cliente e tentar de novo com espera crescente resolve a maioria dos casos.
const HEADERS = { "User-Agent": "agro-monitor-web (dados abertos; github.com/lucas-h-rosa/agro-monitor-web)", Accept: "application/json" };

export async function getJson<T>(url: string, attempts = 5): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(60_000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return (await response.json()) as T;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 3000 * attempt));
    }
  }
  throw new Error(`Falha ao consultar ${url}: ${String(lastError)}`);
}
