import FondLumineux, { Rayons } from "@/components/FondLumineux";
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
        {/* Décor fixe : cercle noir + rayons, flouté par la carte en verre au premier plan */}
        <div className="parcours__decor" aria-hidden>
          <FondLumineux rayons={false} />
          <div className="hero-x__scene">
            <Rayons halo />
            <div className="hero-x__cercle" />
          </div>
        </div>
        <Parcours annule={Boolean(annule)} />
      </main>
    </div>
  );
}
