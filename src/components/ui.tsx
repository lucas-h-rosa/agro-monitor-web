import type { ReactNode } from "react";

// Seção separada por filete, no estilo de página de jornal.
export function Card({ title, subtitle, children, className = "" }: { title?: string; subtitle?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`border-t-2 border-fg pt-3 ${className}`}>
      {title && (
        <header className="mb-4">
          <h2 className="text-xl font-semibold leading-tight">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
        </header>
      )}
      {children}
    </section>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: "up" | "down" }) {
  return (
    <div className="sm:border-l sm:border-line sm:px-5 sm:first:border-l-0 sm:first:pl-0">
      <p className="text-[0.7rem] font-medium uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="mt-1 font-display text-4xl font-semibold leading-tight">{value}</p>
      {hint && <p className={`mt-0.5 text-xs ${tone === "up" ? "font-medium text-accent" : tone === "down" ? "font-medium text-brand" : "text-muted"}`}>{hint}</p>}
    </div>
  );
}

export function PageTitle({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-8 max-w-3xl">
      <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-3 text-lg text-muted">{description}</p>
    </div>
  );
}
