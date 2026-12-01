import "server-only";
import Stripe from "stripe";
import { env, envOptionnelle } from "./env";
import type { Offre, OffreId } from "./offres";

let client: Stripe | null = null;

export function stripe(): Stripe {
  if (!client) client = new Stripe(env("STRIPE_SECRET_KEY"));
  return client;
}

/** Nom de la variable d'environnement contenant l'ID Stripe de chaque offre. */
export const VARIABLES_PRIX: Record<OffreId, string> = {
  essentiel: "STRIPE_PRICE_ESSENTIEL",
  pro: "STRIPE_PRICE_PRO",
  premium: "STRIPE_PRICE_PREMIUM",
};

export type LignePaiement = {
  ligne: Stripe.Checkout.SessionCreateParams.LineItem;
  montant: number; // en centimes, ce que le client paiera réellement
};

/**
 * Construit la ligne de paiement d'une offre :
 *  - si STRIPE_PRICE_<OFFRE> est défini → utilise le produit/tarif créé dans Stripe
 *    (accepte un ID de tarif « price_… » ou de produit « prod_… »)
 *  - sinon → montant et nom tirés de lib/offres.ts
 */
export async function lignePaiement(offre: Offre, nomProduit: string): Promise<LignePaiement> {
  const nomVariable = VARIABLES_PRIX[offre.id];
  const id = envOptionnelle(nomVariable);

  if (!id) {
    return {
      montant: offre.prix,
      ligne: {
        quantity: 1,
        price_data: {
          currency: "eur",
          unit_amount: offre.prix,
          product_data: {
            name: nomProduit,
            description: [offre.inclutPrecedente, ...offre.fonctionnalites]
              .filter(Boolean)
              .join(" · "),
          },
        },
      },
    };
  }

  let prix: Stripe.Price;
  if (id.startsWith("prod_")) {
    const produit = await stripe().products.retrieve(id, { expand: ["default_price"] });
    if (!produit.default_price || typeof produit.default_price === "string") {
      throw new Error(`${nomVariable} : le produit ${id} n'a pas de tarif par défaut dans Stripe.`);
    }
    prix = produit.default_price;
  } else if (id.startsWith("price_")) {
    prix = await stripe().prices.retrieve(id);
  } else {
    throw new Error(`${nomVariable} doit commencer par « price_ » ou « prod_ » (valeur : ${id}).`);
  }

  if (prix.type !== "one_time") {
    throw new Error(`${nomVariable} : le tarif ${prix.id} est récurrent, il doit être « Ponctuel ».`);
  }
  if (!prix.active) {
    throw new Error(`${nomVariable} : le tarif ${prix.id} est archivé dans Stripe.`);
  }
  if (prix.unit_amount == null) {
    throw new Error(`${nomVariable} : le tarif ${prix.id} n'a pas de montant fixe.`);
  }
  if (prix.unit_amount !== offre.prix) {
    console.warn(
      `Attention : ${nomVariable} vaut ${prix.unit_amount / 100} € dans Stripe ` +
        `mais ${offre.prix / 100} € dans lib/offres.ts (prix affiché sur le site).`,
    );
  }

  return { montant: prix.unit_amount, ligne: { quantity: 1, price: prix.id } };
}
