import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailValide } from "@/lib/email";
import { ErreurConfig, envOptionnelle, siteUrl } from "@/lib/env";
import { getOffre, SITE } from "@/lib/offres";
import { lignePaiement, stripe } from "@/lib/stripe";
import { diagnostiquerErreurBdd, typeCleSupabase } from "@/lib/supabase-config";

export const runtime = "nodejs";

/**
 * Codes d'erreur affichés au client (sans détail sensible) pour faciliter le dépannage.
 * Le détail complet est dans les logs Vercel et sur /admin/configuration.
 */
function echec(code: string, err: unknown, status = 502) {
  const variable = err instanceof ErreurConfig ? ` ${err.variable}` : "";
  console.error(`[commande] ${code}${variable} :`, err);
  return NextResponse.json(
    {
      erreur: `Le paiement est momentanément indisponible. Réessayez dans un instant. (code : ${code})`,
      code,
    },
    { status },
  );
}

/**
 * Étape 2 → 3 :
 *  1. enregistre la commande « en attente de paiement »
 *  2. crée la session Stripe Checkout (montant + e-mail pré-rempli)
 *  3. renvoie l'URL de paiement
 */
export async function POST(req: Request) {
  let body: { email?: unknown; offre?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ erreur: "Requête invalide." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const offre = getOffre(typeof body.offre === "string" ? body.offre : "");

  if (!emailValide(email)) {
    return NextResponse.json({ erreur: "Adresse e-mail invalide." }, { status: 400 });
  }
  if (!offre) {
    return NextResponse.json({ erreur: "Offre inconnue." }, { status: 400 });
  }

  // Tarif : produit Stripe (STRIPE_PRICE_…) ou montant de lib/offres.ts
  let paiement;
  try {
    paiement = await lignePaiement(offre, `Offre ${offre.nom} — ${SITE.produit}`);
  } catch (err) {
    return echec(err instanceof ErreurConfig ? "CONFIG_STRIPE" : "STRIPE_TARIF", err);
  }

  // 1. Commande en attente (le prix vient du serveur, jamais du navigateur)
  let commandeId: string;
  let codeSuivi: string | undefined;
  try {
    const { data, error } = await db()
      .from("commandes")
      .insert({ email, offre: offre.id, prix: paiement.montant, statut: "en_attente" })
      .select("*") // inclut code_suivi si la migration du suivi a été faite
      .single();
    if (error || !data) throw error ?? new Error("insertion vide");
    commandeId = data.id;
    codeSuivi = data.code_suivi ?? undefined;
  } catch (err) {
    if (err instanceof ErreurConfig) return echec("CONFIG_BDD", err, 500);
    const diag = diagnostiquerErreurBdd(err, typeCleSupabase(envOptionnelle("SUPABASE_SERVICE_ROLE_KEY") ?? ""));
    console.error(`[commande] ${diag.code} : ${diag.conseil}`);
    return echec(diag.code, err, 500);
  }

  // 2. Session Stripe Checkout
  try {
    const base = siteUrl(req);
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      client_reference_id: commandeId,
      metadata: { commande_id: commandeId, offre: offre.id },
      payment_intent_data: {
        metadata: { commande_id: commandeId, offre: offre.id, ...(codeSuivi ? { code_suivi: codeSuivi } : {}) },
        description: `${codeSuivi ? `Commande ${codeSuivi} — ` : ""}Offre ${offre.nom}`,
      },
      line_items: [paiement.ligne],
      locale: "fr",
      success_url: `${base}/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/commande?offre=${offre.id}&annule=1`,
    });

    await db().from("commandes").update({ stripe_session_id: session.id }).eq("id", commandeId);

    return NextResponse.json({ url: session.url });
  } catch (err) {
    return echec(err instanceof ErreurConfig ? "CONFIG_STRIPE" : "STRIPE_PAIEMENT", err);
  }
}
