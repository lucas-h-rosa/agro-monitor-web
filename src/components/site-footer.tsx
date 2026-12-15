import { national } from "@/lib/data";
import { formatDate } from "@/lib/labels";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t-2 border-fg">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-6 text-xs text-muted">
        <p>Dados abertos do IBGE, Open-Meteo e Banco Central. Última coleta em {formatDate(national.updatedAt)}.</p>
        <p>Feito por Lucas Hochmann Rosa</p>
      </div>
    </footer>
  );
}
