"use client";

import { useActionState } from "react";
import { connexion, type EtatConnexion } from "../actions";

export default function LoginForm() {
  const [etat, action, enCours] = useActionState(connexion, {} as EtatConnexion);
  return (
    <form action={action} className="form">
      <label htmlFor="motDePasse">Mot de passe</label>
      <input id="motDePasse" name="motDePasse" type="password" autoComplete="current-password" required autoFocus />
      {etat.erreur && <p className="form__erreur" role="alert">{etat.erreur}</p>}
      <button type="submit" className="btn btn--primary btn--block" disabled={enCours}>
        {enCours ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
