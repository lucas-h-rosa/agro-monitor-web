import Link from "next/link";
import { PageTitle } from "@/components/ui";

export default function NotFound() {
  return (
    <>
      <PageTitle title="Página não encontrada" description="O endereço não existe ou mudou de lugar. Volte ao mapa do Brasil ou escolha um estado no menu." />
      <Link href="/" className="text-brand underline">
        Voltar ao início
      </Link>
    </>
  );
}
