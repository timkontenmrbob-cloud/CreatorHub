-- ==============================================================================
-- MR.BOB CREATOR HUB — SUPABASE DATABASE MIGRATION
-- Migration: 20261228000001_create_editor_system.sql
-- Description: Tab editor admin. Stok dan urutan hadiah, tulisan landing,
--              dan foto hadiah. Aman dijalankan lebih dari sekali.
-- ==============================================================================

-- 1. STOK DAN URUTAN HADIAH
-- stock kosong (null) = tidak dibatasi, jadi hadiah yang ada sekarang tetap bisa ditukar.
alter table public.rewards add column if not exists stock integer check (stock >= 0);
alter table public.rewards add column if not exists sort_order integer;

-- 2. STOK BERKURANG SAAT DITUKAR, KEMBALI SAAT DITOLAK
create or replace function public.take_reward_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
begin
  -- Baris hadiah dikunci oleh update ini, jadi dua penukaran bersamaan tidak bisa
  -- mengambil stok terakhir yang sama.
  update public.rewards
  set stock = stock - 1
  where id = new.reward_id and stock > 0;

  if not found then
    select name into v_name from public.rewards where id = new.reward_id and stock = 0;
    if found then
      raise exception 'Stok % sudah habis.', v_name;
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.return_reward_stock()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.rewards
  set stock = stock + 1
  where id = new.reward_id and stock is not null;
  return new;
end;
$$;

drop trigger if exists redemptions_take_stock on public.redemptions;
create trigger redemptions_take_stock
before insert on public.redemptions
for each row execute function public.take_reward_stock();

drop trigger if exists redemptions_return_stock on public.redemptions;
create trigger redemptions_return_stock
after update of status on public.redemptions
for each row
when (new.status = 'rejected' and old.status is distinct from 'rejected')
execute function public.return_reward_stock();

revoke execute on function public.take_reward_stock() from public, anon, authenticated;
revoke execute on function public.return_reward_stock() from public, anon, authenticated;

-- 3. TULISAN LANDING
create table if not exists public.site_content (
  id text primary key,
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

alter table public.site_content enable row level security;

drop policy if exists "site_content_select_public" on public.site_content;
create policy "site_content_select_public"
on public.site_content for select
using (true);

drop policy if exists "site_content_admin_modify" on public.site_content;
create policy "site_content_admin_modify"
on public.site_content for all to authenticated
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

-- 4. TEMPAT FOTO HADIAH (bisa dilihat umum, hanya admin yang mengunggah)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('reward-images', 'reward-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "reward_images_admin_insert" on storage.objects;
create policy "reward_images_admin_insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'reward-images' and public.is_admin(auth.uid()));

-- 5. ADMIN MEMPERBAIKI PROFIL KREATOR (hanya kolom ini, bukan email)
create or replace function public.admin_update_creator(
  p_user_id uuid,
  p_full_name text,
  p_tiktok_username text default null,
  p_instagram_username text default null,
  p_whatsapp_number text default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.is_admin(auth.uid()) then
    raise exception 'Hanya admin yang bisa mengubah profil kreator.';
  end if;
  if coalesce(trim(p_full_name), '') = '' then
    raise exception 'Nama tidak boleh kosong.';
  end if;

  update public.profiles
  set full_name = trim(p_full_name),
      tiktok_username = nullif(trim(p_tiktok_username), ''),
      instagram_username = nullif(trim(p_instagram_username), ''),
      whatsapp_number = nullif(trim(p_whatsapp_number), '')
  where id = p_user_id;

  if not found then
    raise exception 'Kreator tidak ditemukan.';
  end if;
end;
$$;

-- 6. ADMIN MENGURANGI POIN. Yang paling cepat hangus dikurangi dulu, dan tercatat di riwayat.
create or replace function public.admin_reduce_points(
  p_user_id uuid,
  p_points integer,
  p_description text,
  p_idempotency_key text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_sisa integer := p_points;
  v_ambil integer;
  v_lot record;
begin
  if auth.uid() is null or not public.is_admin(auth.uid()) then
    raise exception 'Hanya admin yang bisa mengurangi poin.';
  end if;
  if p_points is null or p_points <= 0 then
    raise exception 'Jumlah poin harus lebih dari 0.';
  end if;
  if coalesce(trim(p_description), '') = '' then
    raise exception 'Alasan wajib diisi.';
  end if;
  if exists (select 1 from public.point_transactions where idempotency_key = p_idempotency_key) then
    return;
  end if;

  for v_lot in
    select id, remaining_points from public.point_lots
    where user_id = p_user_id and remaining_points > 0 and expires_at > now()
    order by expires_at asc, id asc
    for update
  loop
    exit when v_sisa <= 0;
    v_ambil := least(v_lot.remaining_points, v_sisa);
    update public.point_lots set remaining_points = remaining_points - v_ambil where id = v_lot.id;
    v_sisa := v_sisa - v_ambil;
  end loop;

  -- Gagal di sini membatalkan semua pengurangan di atas.
  if v_sisa > 0 then
    raise exception 'Poin kreator ini tidak cukup untuk dikurangi sebanyak itu.';
  end if;

  insert into public.point_transactions (user_id, transaction_type, amount, idempotency_key, description)
  values (p_user_id, 'reversed', p_points, p_idempotency_key, trim(p_description));
end;
$$;

revoke execute on function public.admin_update_creator(uuid, text, text, text, text) from public, anon;
revoke execute on function public.admin_reduce_points(uuid, integer, text, text) from public, anon;
grant execute on function public.admin_update_creator(uuid, text, text, text, text) to authenticated;
grant execute on function public.admin_reduce_points(uuid, integer, text, text) to authenticated;
