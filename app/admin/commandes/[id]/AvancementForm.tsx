"use client";

import { useActionState, useState } from "react";
import { ETAPES } from "@/lib/offres";
import { enregistrerAvancement, type EtatAvancement } from "../../actions";

export default function AvancementForm({
  id,
  etape,
  message,
}: {
  id: string;
  etape: string;
  message: string;
}) {
  const [etat, action, enCours] = useActionState(enregistrerAvancement, {} as EtatAvancement);
  const [choix, setChoix] = useState(etape);
  const [texte, setTexte] = useState(message);

  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={id} />
      <fieldset className="choix-etapes">
        <legend>Étape actuelle</legend>
        {ETAPES.map((e, i) => (
          <label key={e.id} className="choix-etape">
            <input
              type="radio"
              name="etape"
              value={e.id}
              checked={choix === e.id}
              onChange={() => setChoix(e.id)}
            />
            <span>
              <strong>{i + 1}. {e.nom}</strong>
              <small>{e.description}</small>
            </span>
          </label>
        ))}
      </fieldset>

      <label htmlFor="message">Message au client (facultatif, visible sur sa page de suivi)</label>
      <textarea
        id="message"
        name="message"
        rows={3}
        maxLength={2000}
        value={texte}
        onChange={(e) => setTexte(e.target.value)}
        placeholder="Ex. : Nous avons bien reçu vos photos, la maquette arrive jeudi."
      />

      {etat.erreur && <p className="form__erreur" role="alert">{etat.erreur}</p>}
      {etat.ok && <p className="form__ok" role="status">{etat.ok}</p>}

      <button type="submit" className="btn btn--primary btn--block" disabled={enCours}>
        {enCours ? "Enregistrement…" : "Enregistrer"}
      </button>
    </form>
  );
}
