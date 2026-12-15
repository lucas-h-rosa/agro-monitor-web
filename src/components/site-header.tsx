import Link from "next/link";
import { LogoMark } from "@/components/logo";
import { StateSelect } from "@/components/state-select";
import { national } from "@/lib/data";

const links = [
  { href: "/", label: "Brasil" },
  { href: "/municipios/", label: "Municípios" },
  { href: "/economia/", label: "Economia" },
  { href: "/clima/", label: "Clima" },
  { href: "/mercado/", label: "Mercado" },
  { href: "/fontes/", label: "Fontes" },
];

const edition = new Intl.DateTimeFormat("pt-BR", { dateStyle: "long" }).format(new Date(national.updatedAt));

export function SiteHeader() {
  return (
    <header className="border-b-2 border-fg bg-bg">
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-line py-2 text-xs text-muted">
          <span className="uppercase tracking-[0.14em]">Agro e economia do Brasil, com dados abertos</span>
          <span>Edição de {edition}</span>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
          <Link href="/" className="flex items-center gap-3">
            <LogoMark size={40} />
            <span className="font-display text-3xl font-semibold leading-none tracking-tight">Agro Monitor</span>
          </Link>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <nav aria-label="Principal" className="flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium">
              {links.map((link) => (
                <Link key={link.href} href={link.href} className="border-b-2 border-transparent pb-0.5 text-muted transition hover:border-brand hover:text-fg">
                  {link.label}
                </Link>
              ))}
            </nav>
            <StateSelect states={national.states} />
          </div>
        </div>
      </div>
    </header>
  );
}
