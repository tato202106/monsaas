-- À exécuter une fois dans Supabase : SQL Editor > New query > Run

create table if not exists public.commandes (
  id                 uuid primary key default gen_random_uuid(),
  email              text not null,
  offre              text not null check (offre in ('essentiel', 'pro', 'premium')),
  prix               integer not null check (prix > 0),          -- en centimes (19900 = 199 €)
  statut             text not null default 'en_attente'
                       check (statut in ('en_attente', 'paye')),
  stripe_session_id  text unique,
  created_at         timestamptz not null default now(),
  paid_at            timestamptz
);

create index if not exists commandes_created_at_idx on public.commandes (created_at desc);
create index if not exists commandes_statut_idx     on public.commandes (statut);

-- Sécurité : RLS activée sans aucune politique = personne ne peut lire/écrire
-- avec la clé publique (anon). Seul le serveur, avec la clé service_role, y accède.
alter table public.commandes enable row level security;
