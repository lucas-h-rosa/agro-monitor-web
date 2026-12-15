import type { Metadata } from "next";
import { MunicipalityTable } from "@/components/municipality-table";
import { PageTitle } from "@/components/ui";
import { municipalities, overview } from "@/lib/data";

export const metadata: Metadata = { title: "Municípios" };

export default function MunicipalitiesPage() {
  return (
    <>
      <PageTitle
        title="Municípios"
        description="Compare os municípios do Oeste Catarinense por rebanho ou produção agrícola. Clique em um município para ver a série histórica."
      />
      <MunicipalityTable items={municipalities} year={overview.latestHerdYear} />
    </>
  );
}
