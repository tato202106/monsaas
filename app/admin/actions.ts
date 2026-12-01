"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_ADMIN, configAdminManquante, creerJeton, motDePasseCorrect } from "@/lib/auth";

export type EtatConnexion = { erreur?: string };

export async function connexion(
  _etat: EtatConnexion,
  formData: FormData,
): Promise<EtatConnexion> {
  const manquante = configAdminManquante();
  if (manquante) {
    return { erreur: `La variable ${manquante} n'est pas définie dans Vercel (puis Redeploy).` };
  }
  const motDePasse = String(formData.get("motDePasse") ?? "");
  // Petit délai pour ralentir les tentatives en rafale
  await new Promise((r) => setTimeout(r, 400));
  if (!motDePasseCorrect(motDePasse)) {
    return { erreur: "Mot de passe incorrect." };
  }
  const { valeur, maxAge } = creerJeton();
  (await cookies()).set(COOKIE_ADMIN, valeur, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge,
  });
  redirect("/admin");
}

export async function deconnexion() {
  (await cookies()).delete(COOKIE_ADMIN);
  redirect("/admin/login");
}
