import "server-only";

/** Lit une variable d'environnement obligatoire (erreur claire si absente). */
export function env(nom: string): string {
  const valeur = process.env[nom];
  if (!valeur) {
    throw new Error(
      `Variable d'environnement manquante : ${nom}. Voir .env.example et le README.`,
    );
  }
  return valeur;
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}
