import "server-only";

/** Valeur nettoyée (espaces et guillemets copiés par erreur) ou undefined. */
export function envOptionnelle(nom: string): string | undefined {
  const brute = process.env[nom];
  if (brute == null) return undefined;
  const valeur = brute.trim().replace(/^["']|["']$/g, "").trim();
  return valeur || undefined;
}

export class ErreurConfig extends Error {
  constructor(public variable: string) {
    super(`Variable d'environnement manquante : ${variable}. Voir .env.example et le README.`);
    this.name = "ErreurConfig";
  }
}

/** Lit une variable d'environnement obligatoire (erreur claire si absente). */
export function env(nom: string): string {
  const valeur = envOptionnelle(nom);
  if (!valeur) throw new ErreurConfig(nom);
  return valeur;
}

/**
 * URL publique du site. Si NEXT_PUBLIC_SITE_URL n'est pas définie,
 * on utilise l'adresse de la requête (fonctionne aussi sur les URL de prévisualisation).
 */
export function siteUrl(req?: Request): string {
  const nom = "NEXT_PUBLIC_SITE_URL"; // lecture dynamique : prise en compte sans rebuild
  const configuree = envOptionnelle(nom);
  if (configuree && /^https?:\/\//.test(configuree)) return configuree.replace(/\/+$/, "");
  if (req) return new URL(req.url).origin;
  return "http://localhost:3000";
}
