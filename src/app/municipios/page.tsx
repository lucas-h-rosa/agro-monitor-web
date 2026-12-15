import type { Metadata } from "next";
import { MunicipalityTable } from "@/components/municipality-table";
import { PageTitle } from "@/components/ui";
import { national } from "@/lib/data";

export const metadata: Metadata = { title: "Municípios" };

export default function MunicipalitiesPage() {
  return (
    <>
      <PageTitle
        title="Municípios"
        description="Compare os municípios do Brasil por rebanho ou produção agrícola. Filtre por estado, busque pelo nome e clique em um município para ver a série histórica."
      />
      <MunicipalityTable year={{ herd: national.latestHerdYear, crop: national.latestCropYear }} />
    </>
  );
}
