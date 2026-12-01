import "server-only";
import { db, type Commande } from "./db";
import { ETAPES, getEtape, getOffre, STATUTS, type EtapeId, type Statut } from "./offres";

export type Filtres = { statut?: Statut; offre?: string; etape?: EtapeId };

export function lireFiltres(params: { statut?: string; offre?: string; etape?: string }): Filtres {
  return {
    statut: params.statut && params.statut in STATUTS ? (params.statut as Statut) : undefined,
    offre: getOffre(params.offre)?.id,
    etape: getEtape(params.etape)?.id,
  };
}

export async function listerCommandes(filtres: Filtres): Promise<Commande[]> {
  let requete = db().from("commandes").select("*").order("created_at", { ascending: false });
  if (filtres.statut) requete = requete.eq("statut", filtres.statut);
  if (filtres.offre) requete = requete.eq("offre", filtres.offre);
  if (filtres.etape) requete = requete.eq("statut", "paye").eq("etape", filtres.etape);
  const { data, error } = await requete.limit(10000);
  if (error) throw new Error(`Supabase : ${error.message}`);
  return (data ?? []) as Commande[];
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function lireCommande(id: string): Promise<Commande | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await db().from("commandes").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Supabase : ${error.message}`);
  return (data as Commande) ?? null;
}

/** Normalise ce que tape le client : « cmd 1a2b3c4d », « 1A2B3C4D »… → « CMD-1A2B3C4D ». */
export function normaliserCode(saisie: string): string | null {
  const brut = saisie.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^CMD/, "");
  return /^[0-9A-F]{8}$/.test(brut) ? `CMD-${brut}` : null;
}

/** Recherche côté client : il faut le numéro ET l'e-mail de la commande. */
export async function trouverCommandeClient(code: string, email: string): Promise<Commande | null> {
  const { data, error } = await db()
    .from("commandes")
    .select("*")
    .eq("code_suivi", code)
    .eq("email", email.trim().toLowerCase())
    .maybeSingle();
  if (error) throw new Error(`Supabase : ${error.message}`);
  return (data as Commande) ?? null;
}

/** Met à jour l'avancement et le message destiné au client. */
export async function majAvancement(id: string, etape: EtapeId, message: string | null) {
  const actuelle = await lireCommande(id);
  if (!actuelle) throw new Error("Commande introuvable.");
  const maintenant = new Date().toISOString();
  const dates = { ...(actuelle.etape_dates ?? {}) };
  if (actuelle.etape !== etape || !dates[etape]) dates[etape] = maintenant;
  // Revenir en arrière efface les dates des étapes suivantes
  const index = ETAPES.findIndex((e) => e.id === etape);
  for (const e of ETAPES.slice(index + 1)) delete dates[e.id];

  const { error } = await db()
    .from("commandes")
    .update({
      etape,
      etape_dates: dates,
      etape_updated_at: maintenant,
      message_client: message,
    })
    .eq("id", id);
  if (error) throw new Error(`Supabase : ${error.message}`);
}
