import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";
import { normaliserUrlSupabase } from "./supabase-config";
import type { OffreId, Statut } from "./offres";
import type { Reponses } from "./questionnaire";

export type Commande = {
  id: string;
  email: string;
  offre: OffreId;
  prix: number;
  statut: Statut;
  stripe_session_id: string | null;
  created_at: string;
  paid_at: string | null;
  // Colonnes du suivi (supabase/migration-002-suivi.sql) — absentes si la migration n'est pas faite
  code_suivi?: string | null;
  etape?: string | null;
  etape_dates?: Record<string, string> | null;
  etape_updated_at?: string | null;
  message_client?: string | null;
  // Questionnaire (supabase/migration-003-questionnaire.sql)
  reponses?: Reponses | null;
  offre_recommandee?: string | null;
};

let client: SupabaseClient | null = null;

/** Client Supabase serveur (clé service_role) — ne jamais importer côté navigateur. */
export function db(): SupabaseClient {
  if (!client) {
    client = createClient(normaliserUrlSupabase(env("SUPABASE_URL")), env("SUPABASE_SERVICE_ROLE_KEY"), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return client;
}

/** Passe une commande à « payé » (idempotent). */
export async function marquerPayee(commandeId: string, sessionId: string) {
  const { error } = await db()
    .from("commandes")
    .update({ statut: "paye", paid_at: new Date().toISOString(), stripe_session_id: sessionId })
    .eq("id", commandeId)
    .eq("statut", "en_attente");
  if (error) throw new Error(`Supabase : ${error.message}`);
}
