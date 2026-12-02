import "server-only";
import { db } from "./db";
import { envOptionnelle } from "./env";
import { OFFRES, formatPrix } from "./offres";
import { lignePaiement, stripe, VARIABLES_PRIX } from "./stripe";
import { diagnostiquerErreurBdd, normaliserUrlSupabase, typeCleSupabase } from "./supabase-config";

export type Etat = "ok" | "erreur" | "attention";
export type Verification = { nom: string; etat: Etat; detail: string };

function message(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

/** Vérifie chaque variable et teste réellement Supabase et Stripe. Aucune valeur secrète n'est affichée. */
export async function verifierConfiguration(origine: string): Promise<Verification[]> {
  const res: Verification[] = [];
  const presente = (nom: string) => Boolean(envOptionnelle(nom));

  // --- Site ---
  const site = envOptionnelle("NEXT_PUBLIC_SITE_URL");
  if (!site) {
    res.push({ nom: "NEXT_PUBLIC_SITE_URL", etat: "attention", detail: `Absente : l'adresse de la page est utilisée à la place (${origine}).` });
  } else if (!/^https?:\/\//.test(site)) {
    res.push({ nom: "NEXT_PUBLIC_SITE_URL", etat: "erreur", detail: `Doit commencer par https:// (valeur actuelle : ${site}).` });
  } else {
    res.push({ nom: "NEXT_PUBLIC_SITE_URL", etat: "ok", detail: site });
  }

  // --- Supabase ---
  const url = envOptionnelle("SUPABASE_URL");
  const cle = envOptionnelle("SUPABASE_SERVICE_ROLE_KEY");
  if (!url) {
    res.push({ nom: "SUPABASE_URL", etat: "erreur", detail: "Absente." });
  } else {
    const corrigee = normaliserUrlSupabase(url);
    res.push(
      !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(corrigee)
        ? { nom: "SUPABASE_URL", etat: "attention", detail: `Format inhabituel : ${url} (attendu : https://xxxx.supabase.co).` }
        : corrigee !== url
          ? { nom: "SUPABASE_URL", etat: "attention", detail: `Corrigée automatiquement en ${corrigee} — mettez plutôt cette valeur exacte dans Vercel.` }
          : { nom: "SUPABASE_URL", etat: "ok", detail: url },
    );
  }
  if (!cle) {
    res.push({ nom: "SUPABASE_SERVICE_ROLE_KEY", etat: "erreur", detail: "Absente." });
  } else {
    const type = typeCleSupabase(cle);
    res.push(
      type === "publique"
        ? { nom: "SUPABASE_SERVICE_ROLE_KEY", etat: "erreur", detail: "C'est la clé PUBLIQUE (anon / publishable) : elle ne peut pas enregistrer de commande. Mettez la clé secrète (sb_secret_…) ou service_role." }
        : type === "inconnue"
          ? { nom: "SUPABASE_SERVICE_ROLE_KEY", etat: "attention", detail: "Format de clé non reconnu : attendu sb_secret_… ou une clé service_role (eyJ…)." }
          : { nom: "SUPABASE_SERVICE_ROLE_KEY", etat: "ok", detail: type === "secret" ? "Clé secrète (sb_secret_…)." : "Clé service_role." },
    );
  }
  if (url && cle) {
    try {
      const { error } = await db().from("commandes").select("id", { head: true, count: "exact" });
      if (error) {
        const diag = diagnostiquerErreurBdd(error, typeCleSupabase(cle));
        res.push({ nom: "Connexion à la base de données", etat: "erreur", detail: `${diag.conseil} (code : ${diag.code})` });
      } else {
        res.push({ nom: "Connexion à la base de données", etat: "ok", detail: "Table « commandes » accessible." });
        const suivi = await db()
          .from("commandes")
          .select("code_suivi, etape, etape_dates, etape_updated_at, message_client", { head: true, count: "exact" });
        res.push(
          suivi.error
            ? { nom: "Suivi de commande", etat: "erreur", detail: `${diagnostiquerErreurBdd(suivi.error, typeCleSupabase(cle)).conseil}` }
            : { nom: "Suivi de commande", etat: "ok", detail: "Colonnes du suivi présentes." },
        );
        const questionnaire = await db()
          .from("commandes")
          .select("reponses, offre_recommandee", { head: true, count: "exact" });
        res.push(
          questionnaire.error
            ? { nom: "Questionnaire", etat: "erreur", detail: "Colonnes du questionnaire absentes : exécutez supabase/migration-003-questionnaire.sql dans SQL Editor (les commandes passent quand même, mais sans les réponses)." }
            : { nom: "Questionnaire", etat: "ok", detail: "Les réponses au questionnaire sont bien enregistrées." },
        );
      }
    } catch (err) {
      res.push({ nom: "Connexion à la base de données", etat: "erreur", detail: `Impossible de joindre Supabase : ${message(err)}` });
    }
  }

  // --- Stripe ---
  const sk = envOptionnelle("STRIPE_SECRET_KEY");
  let stripeOk = false;
  if (!sk) {
    res.push({ nom: "STRIPE_SECRET_KEY", etat: "erreur", detail: "Absente." });
  } else if (sk.startsWith("pk_")) {
    res.push({ nom: "STRIPE_SECRET_KEY", etat: "erreur", detail: "C'est la clé publiable (pk_…) : il faut la clé secrète (sk_…)." });
  } else if (!/^(sk|rk)_(test|live)_/.test(sk)) {
    res.push({ nom: "STRIPE_SECRET_KEY", etat: "erreur", detail: "Format inattendu : doit commencer par sk_test_ ou sk_live_." });
  } else {
    try {
      await stripe().balance.retrieve();
      stripeOk = true;
      res.push({ nom: "STRIPE_SECRET_KEY", etat: "ok", detail: sk.includes("_test_") ? "Valide — mode Test." : "Valide — mode Live (paiements réels)." });
    } catch (err) {
      res.push({ nom: "STRIPE_SECRET_KEY", etat: "erreur", detail: /connection/i.test(message(err)) ? `Impossible de joindre Stripe : ${message(err)}` : `Refusée par Stripe : ${message(err)}` });
    }
  }

  // Produits
  for (const offre of OFFRES) {
    const nom = VARIABLES_PRIX[offre.id];
    if (!presente(nom)) {
      res.push({ nom, etat: "attention", detail: `Vide : prix de lib/offres.ts utilisé (${formatPrix(offre.prix)}).` });
      continue;
    }
    if (!stripeOk) {
      res.push({ nom, etat: "attention", detail: "Non vérifiable tant que STRIPE_SECRET_KEY n'est pas valide." });
      continue;
    }
    try {
      const { montant } = await lignePaiement(offre, offre.nom);
      res.push(
        montant === offre.prix
          ? { nom, etat: "ok", detail: `${formatPrix(montant)} — identique au prix affiché.` }
          : { nom, etat: "attention", detail: `${formatPrix(montant)} dans Stripe mais ${formatPrix(offre.prix)} affiché sur le site.` },
      );
    } catch (err) {
      const m = message(err);
      res.push({
        nom,
        etat: "erreur",
        detail: /No such (price|product)/i.test(m)
          ? `${m} — l'ID n'existe pas dans ce mode (Test/Live) ou a été mal copié.`
          : m,
      });
    }
  }

  // Webhook
  const wh = envOptionnelle("STRIPE_WEBHOOK_SECRET");
  if (!wh) {
    res.push({ nom: "STRIPE_WEBHOOK_SECRET", etat: "erreur", detail: "Absente : les commandes ne passeront jamais à « payé »." });
  } else if (!wh.startsWith("whsec_")) {
    res.push({ nom: "STRIPE_WEBHOOK_SECRET", etat: "erreur", detail: "Doit commencer par whsec_ (secret de signature du webhook)." });
  } else {
    res.push({ nom: "STRIPE_WEBHOOK_SECRET", etat: "ok", detail: "Présente." });
  }
  if (stripeOk) {
    try {
      const endpoints = await stripe().webhookEndpoints.list({ limit: 100 });
      const cible = endpoints.data.filter((e) => e.url.endsWith("/api/webhooks/stripe"));
      const actif = cible.find((e) => e.status === "enabled");
      if (!actif) {
        res.push({ nom: "Webhook Stripe", etat: "erreur", detail: "Aucun webhook actif vers …/api/webhooks/stripe dans ce mode Stripe." });
      } else {
        const ev = actif.enabled_events;
        const manque = ev.includes("*") ? [] : ["checkout.session.completed", "checkout.session.async_payment_succeeded"].filter((e) => !ev.includes(e));
        res.push(
          manque.length
            ? { nom: "Webhook Stripe", etat: "attention", detail: `${actif.url} — événement(s) manquant(s) : ${manque.join(", ")}` }
            : { nom: "Webhook Stripe", etat: "ok", detail: actif.url },
        );
      }
    } catch (err) {
      res.push({ nom: "Webhook Stripe", etat: "attention", detail: `Vérification impossible : ${message(err)}` });
    }
  }

  return res;
}
