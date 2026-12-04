/**
 * ✏️  C'EST ICI QUE VOUS PERSONNALISEZ VOTRE OFFRE ET LES TEXTES DU SITE.
 * Les prix sont définis côté serveur : le client ne peut jamais les modifier.
 */

export const SITE = {
  nom: "MonSaas",
  produit: "SaaS clé en main",
  delai: "24 heures",
  titre: "Commande ton SaaS clé en main.",
  accroche:
    "Tu as une idée ? On conçoit, on développe et on met en ligne ton SaaS : design, comptes clients, paiement en ligne. Livré sous 24 heures, prêt à vendre.",
  /** Version courte de l'accroche, affichée sur téléphone. */
  accrocheCourte: "On conçoit, on développe et on met en ligne ton SaaS. Livré sous 24 h, prêt à vendre.",
  contactEmail: "tato202106@gmail.com",
  /**
   * Mention affichée à côté des prix.
   * Auto-entrepreneur sans TVA : remplacez par "TVA non applicable, art. 293 B du CGI".
   */
  mentionPrix: "TTC",
  /** Paiement en plusieurs fois sans frais (Klarna, activé dans Stripe). 0 pour le masquer. */
  paiementEnFois: 3,
  /** Comparaison affichée près des offres (restez honnête : pas de faux prix barrés). */
  comparaison: "Un SaaS sur mesure se facture souvent plusieurs milliers d'euros en agence.",
};

export type OffreId = "essentiel" | "pro" | "premium";

export type Offre = {
  id: OffreId;
  nom: string;
  prix: number; // en centimes
  description: string;
  inclutPrecedente?: string; // ex. "Tout l'Essentiel"
  fonctionnalites: string[];
  /** Fonctionnalité phare, mise en avant dans un encadré sur la carte de l'offre. */
  vedette?: { titre: string; texte: string };
  populaire?: boolean;
};

export const OFFRES: Offre[] = [
  {
    id: "essentiel",
    nom: "Essentiel",
    prix: 14900,
    description: "Pour présenter ton idée et récolter tes premiers inscrits.",
    fonctionnalites: [
      "Landing page de ton SaaS",
      "Design responsive (mobile, tablette, ordinateur)",
      "Formulaire de liste d'attente",
    ],
  },
  {
    id: "pro",
    nom: "Pro",
    prix: 34900,
    description: "Pour lancer ton SaaS avec tes premiers utilisateurs.",
    inclutPrecedente: "Tout l'Essentiel",
    fonctionnalites: [
      "Inscription et connexion de tes clients",
      "Espace membre pour tes utilisateurs",
      "Tableau de bord administrateur",
    ],
    populaire: true,
  },
  {
    id: "premium",
    nom: "Premium",
    prix: 54900,
    description: "Pour un SaaS qui encaisse dès le premier jour.",
    inclutPrecedente: "Tout le Pro",
    vedette: {
      titre: "Ta plateforme de paiement installée",
      texte:
        "On crée et configure ton compte Stripe, on le branche à ton SaaS : abonnements, paiements uniques, factures automatiques. L'argent de tes clients arrive directement sur ton compte.",
    },
    fonctionnalites: [
      "Plateforme de paiement Stripe installée et configurée",
      "E-mails automatiques (bienvenue, reçus…)",
      "1 mois de maintenance inclus",
    ],
  },
];

/** Ce que contient un SaaS clé en main (section « Ce que tu reçois » de l'accueil). */
export const AVANTAGES: { icone: string; titre: string; texte: string }[] = [
  { icone: "✦", titre: "Design sur mesure", texte: "Un design moderne, à ton image, pensé pour convertir tes visiteurs en clients." },
  { icone: "◎", titre: "Comptes clients", texte: "Tes utilisateurs s'inscrivent, se connectent et retrouvent leur espace." },
  { icone: "€", titre: "Paiement en ligne", texte: "Avec l'offre Premium, on installe ta plateforme de paiement : tes clients paient, l'argent arrive sur ton compte." },
  { icone: "▦", titre: "Tableau de bord", texte: "Tu suis tes clients, tes ventes et ton activité depuis un seul écran." },
  { icone: "▲", titre: "Mise en ligne incluse", texte: "On s'occupe de la mise en ligne : ton SaaS est accessible dès la livraison." },
  { icone: "▢", titre: "Mobile & ordinateur", texte: "Parfaitement lisible et utilisable sur téléphone, tablette et ordinateur." },
];

/** Section « fonctionnalité phare » de l'accueil (offre Premium). */
export const PAIEMENT_PREMIUM = {
  etiquette: "La fonctionnalité phare de l'offre Premium",
  titre: "Ton SaaS encaisse dès le premier jour",
  texte:
    "Le plus dur, quand on lance un SaaS, c'est de mettre en place le paiement. Avec l'offre Premium, on s'en occupe entièrement : ta plateforme de paiement est installée, configurée et reliée à ton SaaS.",
  points: [
    "Création et configuration de ton compte Stripe",
    "Abonnements mensuels ou annuels, paiements uniques, essais gratuits",
    "Factures et reçus envoyés automatiquement à tes clients",
    "Paiements sécurisés par carte bancaire, Apple Pay et Google Pay",
    "L'argent de tes clients versé directement sur ton compte bancaire",
  ],
};

/** Le chemin du client (section « Comment ça marche »). */
export const CHEMIN: { titre: string; texte: string }[] = [
  { titre: "Tu laisses ton e-mail", texte: "Pour qu'on puisse t'envoyer ton SaaS une fois prêt." },
  { titre: "Tu réponds à 3 questions", texte: "Ton idée, le style que tu imagines et ce dont tu as besoin. 1 minute chrono." },
  { titre: "On te conseille la bonne offre", texte: "Selon tes réponses, on te recommande la formule adaptée. Tu restes libre de choisir." },
  { titre: "Tu paies, on livre sous 24 h", texte: "Paiement sécurisé, puis ton SaaS t'est livré par e-mail sous 24 heures." },
];

export const SECURITE: { titre: string; texte: string }[] = [
  { titre: "Paiement 100 % sécurisé", texte: "Le paiement est traité par Stripe. Nous n'avons jamais accès à tes coordonnées bancaires." },
  { titre: "Connexion chiffrée", texte: "Toutes les pages sont servies en HTTPS : tes informations circulent de façon chiffrée." },
  { titre: "Tes réponses restent privées", texte: "Tes réponses au questionnaire servent uniquement à concevoir ton SaaS. Elles ne sont jamais revendues." },
  { titre: "Suivi en temps réel", texte: "Avec ton numéro de commande, tu suis l'avancement de ton SaaS à tout moment." },
];

export const FAQ: { question: string; reponse: string }[] = [
  {
    question: "C'est quoi, un SaaS clé en main ?",
    reponse:
      "Un logiciel en ligne prêt à l'emploi, à ton nom : tes clients s'y inscrivent et paient pour l'utiliser. On s'occupe du design, du développement et de la mise en ligne — toi, tu n'as plus qu'à le vendre.",
  },
  {
    question: "En combien de temps mon SaaS est-il livré ?",
    reponse:
      "Sous 24 heures après ton paiement. Si un élément nous manque, on te contacte par e-mail. Tu peux suivre chaque étape sur la page « Suivre ma commande ».",
  },
  {
    question: "Pourquoi un questionnaire avant de choisir l'offre ?",
    reponse:
      "Pour te conseiller la formule vraiment adaptée à ton projet, et pour que ton SaaS corresponde dès le départ à ce que tu imagines. Tu restes libre de choisir n'importe quelle offre.",
  },
  {
    question: "Vous installez aussi le paiement de mon SaaS ?",
    reponse:
      "Oui, avec l'offre Premium : on crée et configure ta plateforme de paiement Stripe (abonnements, paiements uniques, factures automatiques) et on la branche à ton SaaS. L'argent de tes clients arrive directement sur ton compte, nous n'y touchons jamais.",
  },
  {
    question: "Puis-je payer en plusieurs fois ?",
    reponse:
      "Oui : sur la page de paiement, tu peux choisir de payer en 3 fois sans frais avec Klarna (sous réserve d'acceptation par Klarna). Nous recevons le paiement, toi tu le répartis sur 3 mois.",
  },
  {
    question: "Le paiement est-il sécurisé ?",
    reponse:
      "Oui. Le paiement est traité par Stripe, leader du paiement en ligne. Nous n'avons jamais accès à tes coordonnées bancaires.",
  },
  {
    question: "Y a-t-il un abonnement ?",
    reponse:
      "Non. Tu paies une seule fois le prix de l'offre choisie (ou en 3 fois sans frais). Seuls le nom de domaine et l'hébergement éventuels restent à ta charge (souvent moins de 30 € par an), et à ton nom.",
  },
];

export const GARANTIE = {
  titre: "Satisfait ou remboursé pendant 14 jours",
  texte:
    "Si le SaaS livré ne te convient pas, on le retravaille. Et si tu n'es toujours pas satisfait, on te rembourse intégralement, sans justification.",
};

/** Message affiché sur la page de remerciement, après le paiement. */
export const APRES_PAIEMENT =
  "On commence la création de ton SaaS tout de suite. Tu le recevras à cette adresse e-mail sous 24 heures.";

export function getOffre(id: string | null | undefined): Offre | undefined {
  return OFFRES.find((o) => o.id === id);
}

/** « ou 3 × 183 € sans frais » — null si le paiement en plusieurs fois est désactivé. */
export function texteEnFois(centimes: number): string | null {
  const n = SITE.paiementEnFois;
  if (!n || n < 2) return null;
  // Montant exact seulement s'il tombe juste (sinon Klarna répartit les centimes autrement)
  return centimes % (n * 100) === 0
    ? `ou ${n} × ${formatPrix(centimes / n)} sans frais`
    : `ou en ${n} fois sans frais`;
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
    description: "Ton paiement est confirmé et ta commande est enregistrée.",
  },
  {
    id: "en_traitement",
    nom: "En traitement",
    description: "On étudie tes réponses et on prépare ton projet.",
  },
  {
    id: "en_realisation",
    nom: "En cours de réalisation",
    description: "Ton SaaS est en cours de création.",
  },
  {
    id: "livree",
    nom: "Livrée",
    description: "Ton SaaS t'a été envoyé par e-mail.",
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
