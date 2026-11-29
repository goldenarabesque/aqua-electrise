-- Schéma Supabase pour les demandes de devis Aqua Electrise.
-- À exécuter dans l'éditeur SQL de Supabase (une seule fois).

create table if not exists public.demandes_devis (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  cree_le timestamptz not null default now(),
  metier text not null check (metier in ('plomberie', 'electricite', 'les-deux')),
  nature text not null,
  urgence boolean not null default false,
  description text not null,
  code_postal text not null,
  ville text not null,
  surface numeric,
  nom text not null,
  telephone text not null,
  email text,
  contact text not null check (contact in ('telephone', 'email')),
  fichiers jsonb not null default '[]'::jsonb,
  traitee boolean not null default false
);

-- Sécurité : RLS activé SANS aucune politique publique.
-- Seule la clé « service_role » (utilisée côté serveur par le site) peut lire ou écrire.
alter table public.demandes_devis enable row level security;

-- Stockage privé des photos et documents
insert into storage.buckets (id, name, public)
values ('devis', 'devis', false)
on conflict (id) do nothing;

-- Conservation RGPD : supprimer les demandes de plus de 3 ans sans suite (à planifier, ex. pg_cron)
-- delete from public.demandes_devis where cree_le < now() - interval '3 years';
