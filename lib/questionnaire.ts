/**
 * ✏️  Questionnaire (3 questions) et règle de recommandation d'offre.
 * Fichier partagé entre le navigateur et le serveur.
 *
 * Ordre des questions : 1. projet  →  2. style  →  3. besoins.
 * « cible » et « vente » ne sont plus posées : elles restent définies ici
 * uniquement pour afficher les réponses des anciennes commandes dans l'admin.
 */
import type { OffreId } from "./offres";

export type Choix = { valeur: string; libelle: string; aide?: string };

export const QUESTIONS = {
  projet: {
    numero: 1,
    titre: "C'est quoi, ton idée de SaaS ?",
    aide: "Décris-la en quelques phrases : à quoi il sert, quel problème il règle.",
    placeholder: "Ex. : une appli qui permet aux restaurants de gérer leurs réservations en ligne.",
  },
  // Ancienne question (plus posée)
  cible: {
    numero: 0,
    titre: "À qui veux-tu vendre ?",
    choix: [
      { valeur: "b2b", libelle: "Aux entreprises", aide: "B2B — professionnels, commerces, indépendants" },
      { valeur: "b2c", libelle: "Aux particuliers", aide: "B2C — le grand public" },
      { valeur: "les_deux", libelle: "Aux deux", aide: "Entreprises et particuliers" },
    ] as Choix[],
  },
  // Ancienne question (plus posée)
  vente: {
    numero: 0,
    titre: "Comment aimerais-tu vendre ?",
    choix: [
      { valeur: "abonnement", libelle: "Abonnement", aide: "Tes clients paient chaque mois ou chaque année" },
      { valeur: "unique", libelle: "Paiement unique", aide: "Un seul paiement pour accéder au service" },
      { valeur: "freemium", libelle: "Gratuit + version payante", aide: "Freemium : une base gratuite, des options payantes" },
      { valeur: "indecis", libelle: "Je ne sais pas encore", aide: "On t'aidera à choisir" },
    ] as Choix[],
  },
  style: {
    numero: 2,
    titre: "Quel style visuel imagines-tu ?",
    choix: [
      { valeur: "sombre", libelle: "Sombre & tech", aide: "Fond noir, effets lumineux, ambiance futuriste" },
      { valeur: "clair", libelle: "Clair & minimaliste", aide: "Beaucoup de blanc, épuré, élégant" },
      { valeur: "colore", libelle: "Coloré & convivial", aide: "Couleurs vives, ton chaleureux" },
      { valeur: "corporate", libelle: "Sobre & professionnel", aide: "Sérieux, rassurant, institutionnel" },
    ] as Choix[],
    placeholderDetails: "Facultatif : tes couleurs, ton logo, des sites qui t'inspirent…",
  },
  besoins: {
    numero: 3,
    titre: "De quoi as-tu besoin au lancement ?",
    aide: "Plusieurs choix possibles.",
    choix: [
      { valeur: "vitrine", libelle: "Une page qui présente mon SaaS" },
      { valeur: "comptes", libelle: "Inscription et connexion de mes clients" },
      { valeur: "paiement", libelle: "Paiement en ligne" },
      { valeur: "admin", libelle: "Un tableau de bord pour tout gérer" },
      { valeur: "emails", libelle: "E-mails automatiques (bienvenue, factures…)" },
      { valeur: "conseil", libelle: "Je ne sais pas, conseillez-moi" },
    ] as Choix[],
  },
};

export const NB_QUESTIONS = 3;

export type Reponses = {
  projet: string;
  cible: string;
  vente: string;
  style: string;
  styleDetails: string;
  besoins: string[];
};

export const REPONSES_VIDES: Reponses = {
  projet: "",
  cible: "",
  vente: "",
  style: "",
  styleDetails: "",
  besoins: [],
};

const valeurs = (choix: Choix[]) => choix.map((c) => c.valeur);

export function libelleChoix(question: keyof typeof QUESTIONS, valeur: string): string {
  const q = QUESTIONS[question] as { choix?: Choix[] };
  return q.choix?.find((c) => c.valeur === valeur)?.libelle ?? valeur;
}

/** Vérifie une question précise (pour le bouton « Continuer »). Renvoie un message d'erreur ou null. */
export function erreurQuestion(numero: number, r: Reponses): string | null {
  switch (numero) {
    case 1:
      return r.projet.trim().length < 10 ? "Décris ton idée en quelques mots (10 caractères minimum)." : null;
    case 2:
      return valeurs(QUESTIONS.style.choix).includes(r.style) ? null : "Choisis un style.";
    case 3:
      return r.besoins.length > 0 ? null : "Choisis au moins une réponse.";
    default:
      return null;
  }
}

/** Nettoie et valide les réponses reçues par le serveur. */
export function validerReponses(brut: unknown): Reponses | null {
  if (!brut || typeof brut !== "object") return null;
  const b = brut as Record<string, unknown>;
  const texte = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
  const r: Reponses = {
    projet: texte(b.projet, 2000),
    cible: texte(b.cible, 30),
    vente: texte(b.vente, 30),
    style: texte(b.style, 30),
    styleDetails: texte(b.styleDetails, 1000),
    besoins: Array.isArray(b.besoins)
      ? [...new Set(b.besoins.filter((x): x is string => typeof x === "string"))].filter((x) =>
          valeurs(QUESTIONS.besoins.choix).includes(x),
        )
      : [],
  };
  for (let n = 1; n <= NB_QUESTIONS; n++) if (erreurQuestion(n, r)) return null;
  return r;
}

const NIVEAU: Record<OffreId, number> = { essentiel: 0, pro: 1, premium: 2 };
const PAR_NIVEAU: OffreId[] = ["essentiel", "pro", "premium"];

/** Recommande une offre à partir des réponses, avec les raisons affichées au client. */
export function recommanderOffre(r: Reponses): { offre: OffreId; raisons: string[] } {
  let niveau = 0;
  const raisons: string[] = [];
  const monter = (n: number, raison: string) => {
    niveau = Math.max(niveau, n);
    raisons.push(raison);
  };

  if (r.besoins.includes("paiement") || ["abonnement", "unique", "freemium"].includes(r.vente)) {
    monter(
      2,
      "Tu veux encaisser tes clients en ligne : avec Premium, on installe et configure ta plateforme de paiement (abonnements, factures…) et l'argent arrive directement sur ton compte.",
    );
  }
  if (r.besoins.includes("emails")) monter(2, "Les e-mails automatiques (bienvenue, reçus…) font partie de l'offre Premium.");
  if (r.besoins.includes("admin")) monter(1, "Tu veux un tableau de bord pour tout gérer : il est inclus dès l'offre Pro.");
  if (r.besoins.includes("comptes") || r.vente === "freemium") {
    monter(1, "Tes clients auront besoin d'un compte pour se connecter : c'est inclus dès l'offre Pro.");
  }
  if (r.cible === "b2b" && niveau >= 1 && r.besoins.includes("admin")) {
    raisons.push("Pour une clientèle professionnelle, le tableau de bord t'aide à suivre chaque compte client.");
  }
  if (r.besoins.includes("conseil") && raisons.length === 0) {
    monter(1, "Tu n'es pas encore sûr de tes besoins : l'offre Pro est la plus complète pour démarrer sereinement.");
  }
  if (raisons.length === 0) {
    raisons.push("Tu veux d'abord présenter ton idée et récolter des inscrits : l'offre Essentiel suffit pour commencer.");
  }
  // Raisons dédoublonnées, dans l'ordre
  return { offre: PAR_NIVEAU[niveau], raisons: [...new Set(raisons)].slice(0, 3) };
}
