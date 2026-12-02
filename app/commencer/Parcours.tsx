"use client";

import { useEffect, useMemo, useState } from "react";
import Vedette from "@/components/Vedette";
import { emailValide } from "@/lib/email";
import { GARANTIE, OFFRES, SITE, formatPrix, getOffre, texteEnFois, type OffreId } from "@/lib/offres";
import {
  NB_QUESTIONS,
  QUESTIONS,
  REPONSES_VIDES,
  erreurQuestion,
  recommanderOffre,
  type Choix,
  type Reponses,
} from "@/lib/questionnaire";

const CLE = "parcours-saas-v1";
const ETAPE_OFFRES = NB_QUESTIONS + 1;

type Etat = { etape: number; email: string; reponses: Reponses };
const ETAT_INITIAL: Etat = { etape: 0, email: "", reponses: REPONSES_VIDES };

function lire(): Etat | null {
  try {
    const brut = sessionStorage.getItem(CLE);
    if (!brut) return null;
    const e = JSON.parse(brut) as Etat;
    return { ...ETAT_INITIAL, ...e, reponses: { ...REPONSES_VIDES, ...e.reponses } };
  } catch {
    return null;
  }
}

function sauver(e: Etat) {
  try {
    sessionStorage.setItem(CLE, JSON.stringify(e));
  } catch {
    /* navigation privée : on continue sans sauvegarde */
  }
}

export default function Parcours({ annule }: { annule: boolean }) {
  const [etat, setEtat] = useState<Etat>(ETAT_INITIAL);
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState<OffreId | null>(null);

  // Reprise du parcours (rechargement, retour depuis Stripe)
  useEffect(() => {
    const sauve = lire();
    if (sauve) setEtat(sauve);
  }, []);

  const maj = (partiel: Partial<Etat>) =>
    setEtat((e) => {
      const suivant = { ...e, ...partiel };
      sauver(suivant);
      return suivant;
    });
  const majReponse = <K extends keyof Reponses>(cle: K, valeur: Reponses[K]) => {
    setErreur(null);
    setEtat((e) => {
      const suivant = { ...e, reponses: { ...e.reponses, [cle]: valeur } };
      sauver(suivant);
      return suivant;
    });
  };

  const { etape, email, reponses } = etat;
  const conseil = useMemo(() => recommanderOffre(reponses), [reponses]);

  function suivant(e?: React.FormEvent) {
    e?.preventDefault();
    if (etape === 0) {
      if (!emailValide(email.trim())) {
        setErreur("Saisis une adresse e-mail valide (ex. nom@domaine.fr).");
        return;
      }
      maj({ email: email.trim(), etape: 1 });
    } else {
      const err = erreurQuestion(etape, reponses);
      if (err) {
        setErreur(err);
        return;
      }
      maj({ etape: etape + 1 });
    }
    setErreur(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function precedent() {
    setErreur(null);
    maj({ etape: Math.max(0, etape - 1) });
  }

  async function choisir(offre: OffreId) {
    setErreur(null);
    setEnvoi(offre);
    try {
      const res = await fetch("/api/commande", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, offre, reponses }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.erreur || `Une erreur est survenue (code HTTP ${res.status}).`);
      }
      window.location.href = data.url; // → Stripe Checkout
    } catch (err) {
      setErreur(
        err instanceof Error && err.message !== "Failed to fetch"
          ? err.message
          : "Connexion impossible. Vérifie ta connexion internet et réessaie.",
      );
      setEnvoi(null);
    }
  }

  const libelleProgression =
    etape === 0 ? "Ton e-mail" : etape <= NB_QUESTIONS ? `Question ${etape} sur ${NB_QUESTIONS}` : "Ton offre";

  const progression = (
    <div className="parcours__progression" aria-live="polite">
      <span>{libelleProgression}</span>
      <div className="parcours__barre" aria-hidden>
        <span style={{ width: `${Math.round((etape / ETAPE_OFFRES) * 100)}%` }} />
      </div>
    </div>
  );

  const messageErreur = erreur && (
    <p className="form__erreur" role="alert">{erreur}</p>
  );

  const boutons = (texte = "Continuer") => (
    <div className="parcours__actions">
      {etape > 0 && (
        <button type="button" className="btn btn--outline" onClick={precedent}>
          ← Retour
        </button>
      )}
      <button type="submit" className="btn btn--primary btn--lg">
        {texte}
      </button>
    </div>
  );

  const options = (nom: "cible" | "vente" | "style", choix: Choix[], colonnes = false) => (
    <div className={`options${colonnes ? " options--2" : ""}`} role="radiogroup">
      {choix.map((c) => (
        <label key={c.valeur} className="option">
          <input
            type="radio"
            name={nom}
            value={c.valeur}
            checked={reponses[nom] === c.valeur}
            onChange={() => majReponse(nom, c.valeur)}
          />
          <span className="option__texte">
            <strong>{c.libelle}</strong>
            {c.aide && <small>{c.aide}</small>}
          </span>
        </label>
      ))}
    </div>
  );

  // ---------- Étape finale : recommandation + 3 offres ----------
  if (etape >= ETAPE_OFFRES) {
    const offreConseillee = getOffre(conseil.offre)!;
    return (
      <div className="parcours__carte parcours__carte--large parcours__etape">
        <button type="button" className="parcours__retour" onClick={precedent}>
          ← Modifier mes réponses
        </button>
        {progression}
        {annule && (
          <p className="alerte">Le paiement n'a pas été finalisé. Tu peux reprendre quand tu veux.</p>
        )}
        <div className="conseil">
          <p className="etiquette" style={{ textAlign: "left", marginBottom: 8 }}>Notre conseil</p>
          <p className="conseil__titre">
            L'offre {offreConseillee.nom} est faite pour ton projet
          </p>
          <ul>
            {conseil.raisons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p className="conseil__libre">Tu restes libre de choisir l'offre qui te convient.</p>
        </div>

        {SITE.comparaison && <p className="comparaison">{SITE.comparaison} Ici, prix fixe, sans surprise.</p>}

        {messageErreur}

        <div className="offres">
          {OFFRES.map((offre) => {
            const conseillee = offre.id === conseil.offre;
            return (
              <article key={offre.id} className={`carte${conseillee ? " carte--conseil" : ""}`}>
                {conseillee && <span className="badge badge--conseil">Recommandée pour toi</span>}
                <h3 className="carte__nom">{offre.nom}</h3>
                <p className="carte__desc">{offre.description}</p>
                <p className="carte__prix">
                  {formatPrix(offre.prix)}
                  <span> {SITE.mentionPrix}</span>
                </p>
                {texteEnFois(offre.prix) && (
                  <p className="carte__enfois">
                    {texteEnFois(offre.prix)} <span>avec Klarna</span>
                  </p>
                )}
                <Vedette offre={offre} />
                <ul className="carte__liste">
                  {offre.inclutPrecedente && <li className="carte__inclut">{offre.inclutPrecedente}, plus :</li>}
                  {offre.fonctionnalites.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className={`btn btn--block ${conseillee ? "btn--primary" : "btn--outline"}`}
                  onClick={() => choisir(offre.id)}
                  disabled={envoi !== null}
                >
                  {envoi === offre.id ? "Redirection vers le paiement…" : "Choisir cette offre"}
                </button>
                <p className="carte__garantie">🛡️ {GARANTIE.titre}</p>
              </article>
            );
          })}
        </div>
        <p className="parcours__note">
          🔒 Paiement sécurisé par Stripe
          {SITE.paiementEnFois > 1 && <> · {SITE.paiementEnFois}× sans frais avec Klarna</>} · Commande pour{" "}
          <strong>{email}</strong> · Livré sous 24 h
        </p>
      </div>
    );
  }

  // ---------- Étapes e-mail + questions ----------
  return (
    <form className="parcours__carte" onSubmit={suivant} noValidate>
      {progression}
      <div key={etape} className="parcours__etape">
        {etape === 0 && (
          <>
            <h1>Commençons par ton e-mail</h1>
            <p className="parcours__aide">
              C'est là qu'on t'enverra ton SaaS. Il n'est enregistré que si tu passes commande.
            </p>
            <div className="form">
              <label htmlFor="email">Ton adresse e-mail</label>
              <input
                id="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="nom@domaine.fr"
                value={email}
                onChange={(e) => {
                  setErreur(null);
                  setEtat((s) => ({ ...s, email: e.target.value }));
                }}
                aria-invalid={!!erreur}
                autoFocus
              />
            </div>
            {messageErreur}
            {boutons()}
          </>
        )}

        {etape === 1 && (
          <>
            <h1>{QUESTIONS.projet.titre}</h1>
            <p className="parcours__aide">{QUESTIONS.projet.aide}</p>
            <div className="form">
              <textarea
                aria-label={QUESTIONS.projet.titre}
                rows={5}
                maxLength={2000}
                placeholder={QUESTIONS.projet.placeholder}
                value={reponses.projet}
                onChange={(e) => majReponse("projet", e.target.value)}
                autoFocus
              />
            </div>
            {messageErreur}
            {boutons()}
          </>
        )}

        {etape === 2 && (
          <>
            <h1>{QUESTIONS.cible.titre}</h1>
            <p className="parcours__aide">B2B, B2C ou les deux : ça change la façon de présenter ton SaaS.</p>
            {options("cible", QUESTIONS.cible.choix)}
            {messageErreur}
            {boutons()}
          </>
        )}

        {etape === 3 && (
          <>
            <h1>{QUESTIONS.vente.titre}</h1>
            <p className="parcours__aide">Pas d'inquiétude, tu pourras changer d'avis plus tard.</p>
            {options("vente", QUESTIONS.vente.choix, true)}
            {messageErreur}
            {boutons()}
          </>
        )}

        {etape === 4 && (
          <>
            <h1>{QUESTIONS.style.titre}</h1>
            <p className="parcours__aide">On s'en inspire pour le design de ton SaaS.</p>
            {options("style", QUESTIONS.style.choix, true)}
            <div className="form" style={{ marginTop: 14 }}>
              <textarea
                aria-label="Précisions sur le style"
                rows={2}
                maxLength={1000}
                placeholder={QUESTIONS.style.placeholderDetails}
                value={reponses.styleDetails}
                onChange={(e) => majReponse("styleDetails", e.target.value)}
              />
            </div>
            {messageErreur}
            {boutons()}
          </>
        )}

        {etape === 5 && (
          <>
            <h1>{QUESTIONS.besoins.titre}</h1>
            <p className="parcours__aide">{QUESTIONS.besoins.aide}</p>
            <div className="options">
              {QUESTIONS.besoins.choix.map((c) => (
                <label key={c.valeur} className="option">
                  <input
                    type="checkbox"
                    value={c.valeur}
                    checked={reponses.besoins.includes(c.valeur)}
                    onChange={(e) =>
                      majReponse(
                        "besoins",
                        e.target.checked
                          ? [...reponses.besoins, c.valeur]
                          : reponses.besoins.filter((b) => b !== c.valeur),
                      )
                    }
                  />
                  <span className="option__texte">
                    <strong>{c.libelle}</strong>
                  </span>
                </label>
              ))}
            </div>
            {messageErreur}
            {boutons("Voir l'offre recommandée")}
          </>
        )}
      </div>
    </form>
  );
}
