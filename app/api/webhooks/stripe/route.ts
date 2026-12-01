import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { marquerPayee } from "@/lib/db";
import { env } from "@/lib/env";
import { stripe } from "@/lib/stripe";

export const runtime = "nodejs";

/**
 * Webhook Stripe : source de vérité du paiement.
 * Événements à cocher dans Stripe :
 *  - checkout.session.completed
 *  - checkout.session.async_payment_succeeded (moyens de paiement différés)
 */
export async function POST(req: Request) {
  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ erreur: "Signature absente." }, { status: 400 });

  const corps = await req.text(); // corps brut, indispensable à la vérification
  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(corps, signature, env("STRIPE_WEBHOOK_SECRET"));
  } catch (err) {
    console.error("Webhook Stripe : signature invalide", err);
    return NextResponse.json({ erreur: "Signature invalide." }, { status: 400 });
  }

  if (
    event.type === "checkout.session.completed" ||
    event.type === "checkout.session.async_payment_succeeded"
  ) {
    const session = event.data.object;
    const commandeId = session.metadata?.commande_id ?? session.client_reference_id;

    if (commandeId && session.payment_status === "paid") {
      try {
        await marquerPayee(commandeId, session.id);
      } catch (err) {
        console.error("Webhook Stripe : mise à jour impossible", err);
        // 500 → Stripe réessaiera automatiquement
        return NextResponse.json({ erreur: "Mise à jour impossible." }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ recu: true });
}
