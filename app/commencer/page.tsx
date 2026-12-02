import FondLumineux from "@/components/FondLumineux";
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
    <div className="sombre">
      <NavVerre liens={false} />
      <main className="parcours">
        <FondLumineux />
        <Parcours annule={Boolean(annule)} />
      </main>
    </div>
  );
}
