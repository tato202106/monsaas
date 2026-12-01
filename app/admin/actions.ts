"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { COOKIE_ADMIN, configAdminManquante, creerJeton, estAdmin, motDePasseCorrect } from "@/lib/auth";
import { majAvancement } from "@/lib/commandes";
import { getEtape } from "@/lib/offres";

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

export type EtatAvancement = { ok?: string; erreur?: string };

export async function enregistrerAvancement(
  _etat: EtatAvancement,
  formData: FormData,
): Promise<EtatAvancement> {
  if (!(await estAdmin())) return { erreur: "Session expirée : reconnectez-vous." };

  const id = String(formData.get("id") ?? "");
  const etape = getEtape(String(formData.get("etape") ?? ""));
  const message = String(formData.get("message") ?? "").trim().slice(0, 2000) || null;
  if (!etape) return { erreur: "Étape inconnue." };

  try {
    await majAvancement(id, etape.id, message);
  } catch (err) {
    console.error("[admin] avancement :", err);
    const m = err instanceof Error ? err.message : "";
    return {
      erreur: /column|etape|schema cache/i.test(m)
        ? "Les colonnes du suivi n'existent pas : exécutez supabase/migration-002-suivi.sql dans Supabase."
        : "Enregistrement impossible. Réessayez.",
    };
  }
  revalidatePath(`/admin/commandes/${id}`);
  revalidatePath("/admin");
  return { ok: `Enregistré : « ${etape.nom} ». Le client le voit dès maintenant sur la page de suivi.` };
}
