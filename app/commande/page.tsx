import NavVerre from "@/components/NavVerre";
import Link from "next/link";
import { redirect } from "next/navigation";
import { GARANTIE, getOffre, formatPrix, SITE, texteEnFois } from "@/lib/offres";
import CommandeForm from "./CommandeForm";
import Vedette from "@/components/Vedette";

export const metadata = { title: `Ta commande — ${SITE.nom}` };

export default async function CommandePage({
  searchParams,
}: {
  searchParams: Promise<{ offre?: string; annule?: string }>;
}) {
  const { offre: offreId, annule } = await searchParams;
  const offre = getOffre(offreId);
  if (!offre) redirect("/commencer");

  return (
    <div className="sombre">
      <NavVerre liens={false} />
      <main className="etape">
      <div className="etape__carte">
        <Link href="/commencer" className="retour">← Voir toutes les offres</Link>

        <ol className="progression" aria-label="Étapes">
          <li className="fait">Offre</li>
          <li className="actif">E-mail</li>
          <li>Paiement</li>
        </ol>

        {annule && (
          <p className="alerte">
            Le paiement n'a pas été finalisé. Tu peux reprendre quand tu veux.
          </p>
        )}

        <div className="recap">
          <div>
            <p className="recap__label">Offre choisie</p>
            <p className="recap__nom">Offre {offre.nom}</p>
          </div>
          <div className="recap__droite">
            <p className="recap__prix">{formatPrix(offre.prix)}</p>
            {texteEnFois(offre.prix) && <p className="recap__enfois">{texteEnFois(offre.prix)}</p>}
          </div>
        </div>

        <Vedette offre={offre} />

        <ul className="recap__liste">
          {offre.inclutPrecedente && <li>{offre.inclutPrecedente}</li>}
          {offre.fonctionnalites.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>

        <CommandeForm offreId={offre.id} />

        <p className="mention">
          🔒 Paiement sécurisé par Stripe{SITE.paiementEnFois > 1 && `, en ${SITE.paiementEnFois}× sans frais avec Klarna`}. Ton
          SaaS t'est livré sous 24 h après le paiement. 🛡️ {GARANTIE.titre}.
        </p>
      </div>
    </main>
    </div>
  );
}
