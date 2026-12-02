import type { Offre } from "@/lib/offres";

/** Encadré lumineux de la fonctionnalité phare d'une offre (ex. paiement installé en Premium). */
export default function Vedette({ offre }: { offre: Offre }) {
  if (!offre.vedette) return null;
  return (
    <div className="vedette">
      <p className="vedette__titre">
        <span aria-hidden>★</span> {offre.vedette.titre}
      </p>
      <p className="vedette__texte">{offre.vedette.texte}</p>
    </div>
  );
}
