"use server";

import { normaliserCode, trouverCommandeClient } from "@/lib/commandes";
import { emailValide } from "@/lib/email";
import { formatPrix, getOffre } from "@/lib/offres";
import type { VueAvancement } from "@/components/Avancement";

export type ResultatSuivi = {
  erreur?: string;
  commande?: { code: string; offre: string; prix: string; creeLe: string; vue: VueAvancement };
};

export async function rechercherCommande(
  _etat: ResultatSuivi,
  formData: FormData,
): Promise<ResultatSuivi> {
  const code = normaliserCode(String(formData.get("code") ?? ""));
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  // Ralentit les essais en rafale
  await new Promise((r) => setTimeout(r, 500));

  if (!code) return { erreur: "Numéro de commande invalide (format : CMD-XXXXXXXX)." };
  if (!emailValide(email)) return { erreur: "Adresse e-mail invalide." };

  try {
    const c = await trouverCommandeClient(code, email);
    if (!c) {
      return {
        erreur:
          "Aucune commande ne correspond. Vérifiez le numéro et l'adresse e-mail utilisée lors de l'achat.",
      };
    }
    return {
      commande: {
        code: c.code_suivi ?? code,
        offre: `Offre ${getOffre(c.offre)?.nom ?? c.offre}`,
        prix: formatPrix(c.prix),
        creeLe: c.created_at,
        vue: {
          paye: c.statut === "paye",
          etape: c.etape ?? "recue",
          dates: c.etape_dates ?? {},
          paidAt: c.paid_at,
          message: c.message_client ?? null,
          majLe: c.etape_updated_at ?? c.paid_at,
        },
      },
    };
  } catch (err) {
    console.error("[suivi]", err);
    return { erreur: "Le suivi est momentanément indisponible. Réessayez dans un instant." };
  }
}
