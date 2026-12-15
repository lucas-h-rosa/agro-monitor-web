import type { Metadata } from "next";
import { Suspense } from "react";
import { MunicipalityView } from "@/components/municipality-detail";

export const metadata: Metadata = { title: "Município" };

// O município vem do parâmetro ?id= para não gerar 5.570 páginas estáticas.
export default function MunicipalityPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Carregando...</p>}>
      <MunicipalityView />
    </Suspense>
  );
}
