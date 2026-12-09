import Link from "next/link";

/**
 * ✏️  Section « Pourquoi MonSaas ? » de la page d'accueil : tableau comparatif
 *     MonSaas / une agence / tout faire seul.
 *
 * Pour modifier les textes, change uniquement ce qui est entre guillemets ci-dessous.
 * - Pour ajouter une ligne : copie une ligne { critere: …, monsaas: …, agence: …, seul: … }
 *   et colle-la à l'endroit voulu (n'oublie pas la virgule à la fin).
 * - Pour en retirer une : supprime la ligne entière.
 * Le même contenu sert pour l'ordinateur (tableau) et le téléphone (cartes).
 */

const TEXTES = {
  etiquette: "Pourquoi MonSaas ?",
  titre: "Le moyen le plus simple de lancer ton SaaS",
  sousTitre:
    "Compare avec une agence ou avec le fait de tout faire toi-même : tu gagnes du temps, de l'argent, et tu n'as pas besoin de savoir coder.",
  badge: "Recommandé",
  bouton: "Commencer mon projet",
  // Titres des 3 colonnes
  monsaas: "MonSaas",
  agence: "Une agence",
  seul: "Tout faire seul",
  // Sur téléphone, au-dessus des cartes « agence » et « seul »
  compareA: "Comparé à…",
};

const LIGNES = [
  { critere: "Prix", monsaas: "De 59,99 € à 209,99 €, prix fixe", agence: "Souvent plusieurs milliers d'euros", seul: "Gratuit, mais beaucoup de ton temps" },
  { critere: "Délai", monsaas: "Livré sous 24 heures", agence: "Plusieurs semaines", seul: "Plusieurs mois" },
  { critere: "Compétences", monsaas: "Aucune, on fait tout", agence: "Aucune", seul: "Code, design, serveur, paiement" },
  { critere: "Paiement Stripe", monsaas: "Installé et branché (Premium)", agence: "En supplément, sur devis", seul: "À configurer toi-même" },
  { critere: "Paiement en 3 fois", monsaas: "Oui, sans frais", agence: "Selon l'agence", seul: "—" },
  { critere: "Garantie", monsaas: "Satisfait ou remboursé 14 jours", agence: "Selon le contrat", seul: "—" },
];

// Sur téléphone, les cartes « agence » et « seul » ne reprennent que ces lignes (numéros de 0 à 5 dans LIGNES)
const LIGNES_RESUME_MOBILE = [0, 1, 3];

export default function PourquoiMonSaas() {
  return (
    <section id="pourquoi" className="section-x pourquoi">
      <div className="container">
        <span className="etiquette revele">{TEXTES.etiquette}</span>
        <h2 className="titre-x revele">{TEXTES.titre}</h2>
        <p className="sous-titre-x revele">{TEXTES.sousTitre}</p>

        {/* Ordinateur et tablette : tableau */}
        <div className="pourquoi__tableau revele">
          <table>
            <thead>
              <tr>
                <th scope="col"><span className="sr-only">Critère</span></th>
                <th scope="col" className="pourquoi__nous">
                  <span className="pourquoi__badge">{TEXTES.badge}</span>
                  <span className="pourquoi__nom">{TEXTES.monsaas}</span>
                </th>
                <th scope="col">{TEXTES.agence}</th>
                <th scope="col">{TEXTES.seul}</th>
              </tr>
            </thead>
            <tbody>
              {LIGNES.map((l) => (
                <tr key={l.critere}>
                  <th scope="row">{l.critere}</th>
                  <td className="pourquoi__nous">{l.monsaas}</td>
                  <td>{l.agence}</td>
                  <td className={l.seul === "—" ? "pourquoi__vide" : undefined}>{l.seul}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Téléphone : cartes */}
        <div className="pourquoi__mobile revele">
          <div className="pourquoi__carte pourquoi__carte--nous">
            <div className="pourquoi__carte-tete">
              <span className="pourquoi__nom">{TEXTES.monsaas}</span>
              <span className="pourquoi__badge">{TEXTES.badge}</span>
            </div>
            <dl>
              {LIGNES.map((l) => (
                <div key={l.critere}>
                  <dt>{l.critere}</dt>
                  <dd>{l.monsaas}</dd>
                </div>
              ))}
            </dl>
          </div>
          <p className="pourquoi__compare">{TEXTES.compareA}</p>
          {(["agence", "seul"] as const).map((col) => (
            <div key={col} className="pourquoi__carte">
              <p className="pourquoi__carte-titre">{TEXTES[col]}</p>
              <ul>
                {LIGNES_RESUME_MOBILE.map((i) => LIGNES[i])
                  .filter((l) => l && l[col] !== "—")
                  .map((l) => (
                    <li key={l.critere}>{l[col]}</li>
                  ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pourquoi__action revele">
          <Link href="/commencer" className="btn btn--primary btn--lg btn--lumiere">
            {TEXTES.bouton} <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
