create table public.admins(user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;

create function public.is_admin() returns boolean language sql stable security definer set search_path=''
as $$ select exists(select 1 from public.admins where user_id=(select auth.uid())) $$;

create table public.products(
 id uuid primary key default gen_random_uuid(),
 name_ar text not null, name_en text not null,
 category text not null check(category in('women','men','beauty','accessories','home')),
 image text not null,
 url text not null check(url like 'https://%'),
 price numeric check(price>=0), old_price numeric check(old_price>=0), currency text,
 is_new boolean not null default false,
 offer boolean not null default false,
 recommended boolean not null default false,
 published boolean not null default false,
 created_at timestamptz not null default now());
alter table public.products enable row level security;
grant select on public.products to anon;
grant select,insert,update,delete on public.products to authenticated;

create policy "read published" on public.products for select using(published or public.is_admin());
create policy "admin add" on public.products for insert to authenticated with check(public.is_admin());
create policy "admin edit" on public.products for update to authenticated using(public.is_admin()) with check(public.is_admin());
create policy "admin delete" on public.products for delete to authenticated using(public.is_admin());

insert into storage.buckets(id,name,public) values('products','products',true);
create policy "admin images" on storage.objects for all to authenticated
using(bucket_id='products' and public.is_admin()) with check(bucket_id='products' and public.is_admin());
