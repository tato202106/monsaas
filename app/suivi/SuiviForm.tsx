"use client";

import { useActionState, useState } from "react";
import Avancement from "@/components/Avancement";
import { rechercherCommande, type ResultatSuivi } from "./actions";

const dateFr = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });

export default function SuiviForm({ codeInitial }: { codeInitial: string }) {
  const [etat, action, enCours] = useActionState(rechercherCommande, {} as ResultatSuivi);
  // Champs contrôlés : les valeurs saisies restent affichées après une erreur
  const [code, setCode] = useState(codeInitial);
  const [email, setEmail] = useState("");

  if (etat.commande) {
    const c = etat.commande;
    return (
      <div>
        <div className="recap">
          <div>
            <p className="recap__label">Commande {c.code}</p>
            <p className="recap__nom">{c.offre}</p>
            <p className="recap__label">Passée le {dateFr.format(new Date(c.creeLe))}</p>
          </div>
          <p className="recap__prix">{c.prix}</p>
        </div>
        <Avancement vue={c.vue} />
        <a href={`/suivi?commande=${encodeURIComponent(c.code)}`} className="btn btn--outline btn--block">
          Rechercher une autre commande
        </a>
      </div>
    );
  }

  return (
    <form action={action} className="form">
      <label htmlFor="code">Numéro de commande</label>
      <input
        id="code"
        name="code"
        placeholder="CMD-XXXXXXXX"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        autoComplete="off"
        autoCapitalize="characters"
        required
      />
      <label htmlFor="email">E-mail utilisé lors de l'achat</label>
      <input
        id="email"
        name="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="nom@domaine.fr"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
      />
      {etat.erreur && <p className="form__erreur" role="alert">{etat.erreur}</p>}
      <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={enCours}>
        {enCours ? "Recherche…" : "Voir l'avancement"}
      </button>
    </form>
  );
}
