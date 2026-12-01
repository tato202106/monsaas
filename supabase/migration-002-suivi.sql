-- Suivi de commande (avancement visible par le client).
-- À exécuter UNE FOIS dans Supabase : SQL Editor > New query > Run.
-- Sans danger si exécuté plusieurs fois.

alter table public.commandes
  add column if not exists code_suivi text
    default ('CMD-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))),
  add column if not exists etape text not null default 'recue',
  add column if not exists etape_dates jsonb not null default '{}'::jsonb,
  add column if not exists etape_updated_at timestamptz,
  add column if not exists message_client text;

create unique index if not exists commandes_code_suivi_idx on public.commandes (code_suivi);

-- Droits d'accès pour la clé secrète (service_role).
-- Les projets Supabase récents ne les donnent plus automatiquement aux nouvelles tables.
grant usage on schema public to service_role;
grant select, insert, update, delete on table public.commandes to service_role;
