import "server-only";

/**
 * Corrige les erreurs de copier-coller les plus courantes sur SUPABASE_URL :
 *  - « / » ou « /rest/v1 » à la fin
 *  - URL du tableau de bord (https://supabase.com/dashboard/project/<ref>)
 *  - « https:// » oublié
 */
export function normaliserUrlSupabase(brute: string): string {
  let url = brute.trim();
  const tableauDeBord = url.match(/supabase\.com\/dashboard\/project\/([a-z0-9]{10,})/i);
  if (tableauDeBord) return `https://${tableauDeBord[1].toLowerCase()}.supabase.co`;
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  return url.replace(/\/+$/, "").replace(/\/rest\/v1$/i, "").replace(/\/+$/, "");
}

/** Type de clé Supabase, sans jamais exposer sa valeur. */
export function typeCleSupabase(cle: string): "secret" | "service_role" | "publique" | "inconnue" {
  if (cle.startsWith("sb_secret_")) return "secret";
  if (cle.startsWith("sb_publishable_")) return "publique";
  if (cle.startsWith("eyJ")) {
    try {
      const charge = JSON.parse(Buffer.from(cle.split(".")[1], "base64url").toString("utf8"));
      if (charge.role === "service_role") return "service_role";
      if (charge.role === "anon") return "publique";
    } catch {
      /* clé illisible */
    }
  }
  return "inconnue";
}

export type DiagnosticBdd = { code: string; conseil: string };

export const SQL_DROITS =
  "grant usage on schema public to service_role; grant select, insert, update, delete on table public.commandes to service_role;";

/** Traduit une erreur Supabase en code court + conseil en français. */
export function diagnostiquerErreurBdd(
  err: unknown,
  typeCle: ReturnType<typeof typeCleSupabase> = "inconnue",
): DiagnosticBdd {
  const texte =
    err && typeof err === "object"
      ? [
          (err as { code?: string }).code,
          (err as { message?: string }).message,
          (err as { details?: string }).details,
          (err as { hint?: string }).hint,
          (err as { cause?: { message?: string } }).cause?.message,
        ]
          .filter(Boolean)
          .join(" | ")
      : String(err);

  if (/PGRST205|42P01|does not exist|Could not find the table|schema cache/i.test(texte) && !/column/i.test(texte)) {
    return {
      code: "BDD_TABLE",
      conseil:
        "La table « commandes » n'existe pas dans ce projet Supabase. Exécutez le script SQL dans SQL Editor — dans le projet dont l'URL est SUPABASE_URL.",
    };
  }
  if (/PGRST204|column/i.test(texte)) {
    return { code: "BDD_COLONNES", conseil: "Il manque des colonnes : exécutez à nouveau le script SQL complet dans SQL Editor." };
  }
  if (/42501|row-level security|permission denied/i.test(texte)) {
    // Avec la clé secrète, « permission denied » = droits SQL manquants sur la table
    // (les projets Supabase récents ne les donnent plus automatiquement).
    if (typeCle === "secret" || typeCle === "service_role") {
      return {
        code: "BDD_DROITS",
        conseil: `La clé secrète est bonne, mais la table n'a pas les droits d'accès. Exécutez dans Supabase → SQL Editor : ${SQL_DROITS}`,
      };
    }
    return {
      code: "BDD_CLE_PUBLIQUE",
      conseil:
        "La clé utilisée est la clé publique (anon / publishable). Mettez la clé secrète (sb_secret_… ou service_role) dans SUPABASE_SERVICE_ROLE_KEY.",
    };
  }
  if (/invalid api key|unregistered api key|no api key|jwt|401|unauthorized|PGRST301/i.test(texte)) {
    return {
      code: "BDD_CLE_INVALIDE",
      conseil:
        "Supabase refuse la clé : recopiez la clé secrète du MÊME projet que SUPABASE_URL (Project Settings → API Keys).",
    };
  }
  if (/fetch failed|ENOTFOUND|getaddrinfo|Invalid supabaseUrl|ECONNREFUSED|<html|Unexpected token|Invalid path|404/i.test(texte)) {
    return {
      code: "BDD_URL",
      conseil: "SUPABASE_URL est incorrecte : elle doit être de la forme https://xxxx.supabase.co (Project Settings → Data API).",
    };
  }
  return { code: "BDD", conseil: `Erreur Supabase : ${texte || "inconnue"}` };
}
