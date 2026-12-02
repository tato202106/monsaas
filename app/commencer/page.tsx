import FondMarbre from "@/components/FondMarbre";
import NavVerre from "@/components/NavVerre";
import { SITE } from "@/lib/offres";
import Parcours from "./Parcours";

export const metadata = { title: `Commencer mon projet — ${SITE.nom}` };

export default async function CommencerPage({
  searchParams,
}: {
  searchParams: Promise<{ annule?: string }>;
}) {
  const { annule } = await searchParams;
  return (
    <div className="sombre page-marbre">
      <NavVerre liens={false} />
      <main className="parcours">
        {/* Fond marbre liquide animé et flouté */}
        <FondMarbre />
        <Parcours annule={Boolean(annule)} />
      </main>
    </div>
  );
}
