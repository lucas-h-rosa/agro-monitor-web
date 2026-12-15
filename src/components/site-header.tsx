import Link from "next/link";
import { overview } from "@/lib/data";

const links = [
  { href: "/", label: "Visão geral" },
  { href: "/municipios/", label: "Municípios" },
  { href: "/clima/", label: "Clima" },
  { href: "/mercado/", label: "Mercado" },
  { href: "/fontes/", label: "Fontes" },
];

const edition = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date(overview.updatedAt));

export function SiteHeader() {
  return (
    <header className="border-b-2 border-fg bg-bg">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line py-2 text-xs text-muted">
          <span className="uppercase tracking-[0.14em]">Oeste Catarinense, Santa Catarina</span>
          <span>Edição de {edition}</span>
        </div>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 py-4">
          <Link href="/" className="font-display text-3xl font-semibold leading-none tracking-tight">
            Agro Monitor
          </Link>
          <nav aria-label="Principal" className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="border-b-2 border-transparent pb-0.5 text-muted transition hover:border-brand hover:text-fg">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
