import { getOffre } from "@/lib/offres";
import { QUESTIONS, libelleChoix, type Reponses } from "@/lib/questionnaire";

/** Réponses au questionnaire, affichées dans l'admin. */
export default function ReponsesQuestionnaire({
  reponses,
  offreRecommandee,
  offreChoisie,
}: {
  reponses: Reponses;
  offreRecommandee: string | null | undefined;
  offreChoisie: string;
}) {
  const conseil = getOffre(offreRecommandee)?.nom;
  const choisie = getOffre(offreChoisie)?.nom ?? offreChoisie;
  return (
    <>
      {conseil && (
        <p className={`alerte ${conseil === choisie ? "alerte--ok" : ""}`}>
          Offre conseillée : <strong>{conseil}</strong> · offre choisie : <strong>{choisie}</strong>
          {conseil === choisie ? " — le client a suivi le conseil." : "."}
        </p>
      )}
      <dl className="reponses">
        <div>
          <dt>1. {QUESTIONS.projet.titre}</dt>
          <dd>{reponses.projet}</dd>
        </div>
        <div>
          <dt>2. {QUESTIONS.style.titre}</dt>
          <dd>
            {libelleChoix("style", reponses.style)}
            {reponses.styleDetails && <>{"\n"}« {reponses.styleDetails} »</>}
          </dd>
        </div>
        <div>
          <dt>3. {QUESTIONS.besoins.titre}</dt>
          <dd>
            {reponses.besoins.map((b) => (
              <span key={b} className="tag">{libelleChoix("besoins", b)}</span>
            ))}
          </dd>
        </div>
        {/* Anciennes questions : affichées seulement pour les commandes passées avant le questionnaire en 3 questions */}
        {reponses.cible && (
          <div>
            <dt>{QUESTIONS.cible.titre}</dt>
            <dd>{libelleChoix("cible", reponses.cible)}</dd>
          </div>
        )}
        {reponses.vente && (
          <div>
            <dt>{QUESTIONS.vente.titre}</dt>
            <dd>{libelleChoix("vente", reponses.vente)}</dd>
          </div>
        )}
      </dl>
    </>
  );
}
