/**
 * ✏️  C'EST ICI QUE VOUS PERSONNALISEZ VOTRE OFFRE.
 * Les prix sont définis côté serveur : le client ne peut jamais les modifier.
 */

export const SITE = {
  nom: "Studio Web",
  produit: "création de site web",
  titre: "Votre site web professionnel, livré clé en main",
  accroche:
    "Un site moderne, rapide et pensé pour convertir vos visiteurs en clients. Vous choisissez la formule, on s'occupe de tout.",
  contactEmail: "contact@exemple.fr",
};

export type OffreId = "essentiel" | "pro" | "premium";

export type Offre = {
  id: OffreId;
  nom: string;
  prix: number; // en centimes
  description: string;
  inclutPrecedente?: string; // ex. "Tout l'Essentiel"
  fonctionnalites: string[];
  populaire?: boolean;
};

export const OFFRES: Offre[] = [
  {
    id: "essentiel",
    nom: "Essentiel",
    prix: 19900,
    description: "Pour être présent en ligne rapidement.",
    fonctionnalites: [
      "Site vitrine une page (one-page)",
      "Design responsive mobile & tablette",
      "Formulaire de contact",
    ],
  },
  {
    id: "pro",
    nom: "Pro",
    prix: 39900,
    description: "Pour développer votre activité.",
    inclutPrecedente: "Tout l'Essentiel",
    fonctionnalites: ["Jusqu'à 5 pages", "Optimisation SEO de base"],
    populaire: true,
  },
  {
    id: "premium",
    nom: "Premium",
    prix: 59900,
    description: "Pour une présence en ligne complète.",
    inclutPrecedente: "Tout le Pro",
    fonctionnalites: [
      "Blog intégré",
      "Prise de rendez-vous en ligne",
      "1 mois de maintenance inclus",
    ],
  },
];

export const FAQ: { question: string; reponse: string }[] = [
  {
    question: "Comment ça se passe ?",
    reponse:
      "Vous choisissez votre formule et vous réglez en ligne. Dès la confirmation du paiement, nous réalisons votre site et nous vous l'envoyons par e-mail.",
  },
  {
    question: "Quel est le délai de livraison ?",
    reponse:
      "Votre site vous est envoyé sous 7 jours ouvrés pour l'Essentiel, 14 jours pour le Pro et 21 jours pour le Premium, à compter de votre paiement.",
  },
  {
    question: "Le paiement est-il sécurisé ?",
    reponse:
      "Oui. Le paiement est traité par Stripe, leader du paiement en ligne. Nous n'avons jamais accès à vos coordonnées bancaires.",
  },
  {
    question: "Le nom de domaine et l'hébergement sont-ils inclus ?",
    reponse:
      "Nous vous accompagnons pour les choisir et les configurer. Leur coût annuel (souvent moins de 30 €) reste à votre charge et à votre nom.",
  },
];

export const GARANTIE = {
  titre: "Satisfait ou remboursé pendant 14 jours",
  texte:
    "Si le site que nous vous envoyons ne vous convient pas, nous le retravaillons. Et si vous n'êtes toujours pas satisfait, nous vous remboursons intégralement, sans justification.",
};

/** Message affiché sur la page de remerciement, après le paiement. */
export const APRES_PAIEMENT =
  "Nous commençons la réalisation de votre site et vous l'enverrons à cette adresse e-mail dès qu'il sera prêt.";

export function getOffre(id: string | null | undefined): Offre | undefined {
  return OFFRES.find((o) => o.id === id);
}

export function formatPrix(centimes: number): string {
  return new Intl.NumberFormat("fr-FR", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: centimes % 100 === 0 ? 0 : 2,
  }).format(centimes / 100);
}

/**
 * Étapes de suivi visibles par le client sur /suivi (après le paiement).
 * Vous pouvez renommer les libellés et descriptions librement.
 */
export const ETAPES = [
  {
    id: "recue",
    nom: "Commande reçue",
    description: "Votre paiement est confirmé et votre commande est enregistrée.",
  },
  {
    id: "en_traitement",
    nom: "En traitement",
    description: "Nous étudions votre demande et préparons votre projet.",
  },
  {
    id: "en_realisation",
    nom: "En cours de réalisation",
    description: "Votre site est en cours de création.",
  },
  {
    id: "livree",
    nom: "Livrée",
    description: "Votre site vous a été envoyé par e-mail.",
  },
] as const;

export type EtapeId = (typeof ETAPES)[number]["id"];

export function getEtape(id: string | null | undefined) {
  return ETAPES.find((e) => e.id === id);
}

export const STATUTS = {
  en_attente: "En attente de paiement",
  paye: "Payé",
} as const;

export type Statut = keyof typeof STATUTS;
