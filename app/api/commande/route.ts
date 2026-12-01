import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { emailValide } from "@/lib/email";
import { siteUrl } from "@/lib/env";
import { getOffre, SITE } from "@/lib/offres";
import { lignePaiement, stripe } from "@/lib/stripe";

export const runtime = "nodejs";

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
    console.error("Tarif Stripe :", err);
    return NextResponse.json(
      { erreur: "Le paiement est momentanément indisponible. Réessayez dans un instant." },
      { status: 502 },
    );
  }

  // 1. Commande en attente (le prix vient du serveur, jamais du navigateur)
  const { data: commande, error } = await db()
    .from("commandes")
    .insert({ email, offre: offre.id, prix: paiement.montant, statut: "en_attente" })
    .select("id")
    .single();

  if (error || !commande) {
    console.error("Insertion commande :", error);
    return NextResponse.json(
      { erreur: "Impossible d'enregistrer la commande. Réessayez dans un instant." },
      { status: 500 },
    );
  }

  // 2. Session Stripe Checkout
  try {
    const base = siteUrl();
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer_email: email,
      client_reference_id: commande.id,
      metadata: { commande_id: commande.id, offre: offre.id },
      payment_intent_data: { metadata: { commande_id: commande.id, offre: offre.id } },
      line_items: [paiement.ligne],
      locale: "fr",
      success_url: `${base}/merci?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/commande?offre=${offre.id}&annule=1`,
    });

    await db().from("commandes").update({ stripe_session_id: session.id }).eq("id", commande.id);

    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("Stripe Checkout :", err);
    return NextResponse.json(
      { erreur: "Le paiement est momentanément indisponible. Réessayez dans un instant." },
      { status: 502 },
    );
  }
}
