-- Réponses au questionnaire (visibles dans l'admin sur chaque commande).
-- À exécuter UNE FOIS dans Supabase : SQL Editor > New query > Run.
-- Sans danger si exécuté plusieurs fois.

alter table public.commandes
  add column if not exists reponses jsonb,
  add column if not exists offre_recommandee text;

grant select, insert, update, delete on table public.commandes to service_role;
