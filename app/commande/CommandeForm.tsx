"use client";

import { useState } from "react";
import { emailValide } from "@/lib/email";
import type { OffreId } from "@/lib/offres";

export default function CommandeForm({ offreId }: { offreId: OffreId }) {
  const [email, setEmail] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const valeur = email.trim();
    if (!emailValide(valeur)) {
      setErreur("Merci de saisir une adresse e-mail valide (ex. nom@domaine.fr).");
      return;
    }
    setErreur(null);
    setEnvoi(true);
    try {
      const res = await fetch("/api/commande", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: valeur, offre: offreId }),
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
          : "Connexion impossible. Vérifiez votre connexion internet et réessayez.",
      );
      setEnvoi(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="form">
      <label htmlFor="email">Votre adresse e-mail</label>
      <input
        id="email"
        type="email"
        inputMode="email"
        autoComplete="email"
        placeholder="nom@domaine.fr"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (erreur) setErreur(null);
        }}
        aria-invalid={!!erreur}
        aria-describedby={erreur ? "email-erreur" : undefined}
        required
        autoFocus
      />
      {erreur && (
        <p id="email-erreur" className="form__erreur" role="alert">
          {erreur}
        </p>
      )}
      <button type="submit" className="btn btn--primary btn--block btn--lg" disabled={envoi}>
        {envoi ? "Redirection…" : "Continuer vers le paiement"}
      </button>
    </form>
  );
}
