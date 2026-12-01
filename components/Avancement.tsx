import { ETAPES } from "@/lib/offres";

export type VueAvancement = {
  paye: boolean;
  etape: string | null;
  dates: Record<string, string>;
  paidAt: string | null;
  message: string | null;
  majLe: string | null;
};

const dateFr = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Paris",
});

/** Frise des étapes de la commande. Utilisée sur /suivi et dans l'aperçu admin. */
export default function Avancement({ vue }: { vue: VueAvancement }) {
  if (!vue.paye) {
    return (
      <div className="avancement">
        <p className="alerte">
          Cette commande est <strong>en attente de paiement</strong>. Le suivi démarrera dès que
          le paiement sera confirmé.
        </p>
      </div>
    );
  }

  const indexActuel = Math.max(0, ETAPES.findIndex((e) => e.id === (vue.etape ?? "recue")));

  return (
    <div className="avancement">
      <ol className="frise">
        {ETAPES.map((etape, i) => {
          const etat = i < indexActuel ? "fait" : i === indexActuel ? "actuel" : "a-venir";
          const date = vue.dates[etape.id] ?? (etape.id === "recue" ? vue.paidAt : null);
          return (
            <li key={etape.id} className={`frise__etape frise__etape--${etat}`}>
              <span className="frise__point" aria-hidden>{etat === "fait" ? "✓" : i + 1}</span>
              <div>
                <p className="frise__nom">
                  {etape.nom}
                  {etat === "actuel" && <span className="frise__badge">Étape actuelle</span>}
                </p>
                {etat !== "a-venir" && <p className="frise__desc">{etape.description}</p>}
                {etat !== "a-venir" && date && (
                  <p className="frise__date">{dateFr.format(new Date(date))}</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      {vue.message && (
        <div className="message-client">
          <p className="message-client__titre">Message de notre équipe</p>
          <p className="message-client__texte">{vue.message}</p>
        </div>
      )}
    </div>
  );
}
