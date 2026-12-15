import type { Metadata } from "next";
import { PageTitle } from "@/components/ui";
import { WeatherExplorer } from "@/components/weather-explorer";
import { national, weather } from "@/lib/data";

export const metadata: Metadata = { title: "Clima" };

export default function ClimatePage() {
  return (
    <>
      <PageTitle
        title="Clima"
        description="Chuva e temperatura diárias nos últimos 30 dias e na previsão dos próximos 7, nas 27 capitais e em Chapecó."
      />
      <WeatherExplorer days={weather} summary={national.rainSummary} />
    </>
  );
}
