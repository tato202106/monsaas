import "server-only";
import { db, type Commande } from "./db";
import { getOffre, STATUTS, type Statut } from "./offres";

export type Filtres = { statut?: Statut; offre?: string };

export function lireFiltres(params: { statut?: string; offre?: string }): Filtres {
  return {
    statut: params.statut && params.statut in STATUTS ? (params.statut as Statut) : undefined,
    offre: getOffre(params.offre)?.id,
  };
}

export async function listerCommandes(filtres: Filtres): Promise<Commande[]> {
  let requete = db().from("commandes").select("*").order("created_at", { ascending: false });
  if (filtres.statut) requete = requete.eq("statut", filtres.statut);
  if (filtres.offre) requete = requete.eq("offre", filtres.offre);
  const { data, error } = await requete.limit(10000);
  if (error) throw new Error(`Supabase : ${error.message}`);
  return (data ?? []) as Commande[];
}
