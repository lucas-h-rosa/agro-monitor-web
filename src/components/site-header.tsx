import Link from "next/link";

const links = [
  { href: "/", label: "Visão geral" },
  { href: "/municipios/", label: "Municípios" },
  { href: "/clima/", label: "Clima" },
  { href: "/mercado/", label: "Mercado" },
  { href: "/fontes/", label: "Fontes" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-10 border-b border-line bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
        <Link href="/" className="font-mono text-sm font-semibold text-brand">
          agro-monitor
        </Link>
        <nav aria-label="Principal" className="flex flex-wrap gap-4 text-sm text-muted">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition hover:text-fg">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
