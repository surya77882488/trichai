-- =========================================================
-- TrichAI schema
-- =========================================================

-- Updated_at helper
create or replace function public.tg_set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =========================================================
-- profiles
-- =========================================================
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  age int check (age is null or (age > 0 and age < 130)),
  gender text check (gender in ('male','female','other') or gender is null),
  hair_concerns text[] default '{}'::text[],
  current_plan text check (current_plan in ('starter','pro','family') or current_plan is null),
  streak_count int not null default 0,
  last_check_date date,
  scan_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (auth.uid() = id);

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.tg_set_updated_at();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'name', split_part(new.email,'@',1)))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =========================================================
-- scans
-- =========================================================
create table public.scans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  image_url text,
  hair_density int not null check (hair_density between 0 and 100),
  scalp_health int not null check (scalp_health between 0 and 100),
  follicle_activity int not null check (follicle_activity between 0 and 100),
  root_causes jsonb default '[]'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.scans enable row level security;
create index scans_user_created_idx on public.scans(user_id, created_at desc);

create policy "scans_select_own" on public.scans for select to authenticated using (auth.uid() = user_id);
create policy "scans_insert_own" on public.scans for insert to authenticated with check (auth.uid() = user_id);
create policy "scans_delete_own" on public.scans for delete to authenticated using (auth.uid() = user_id);

-- =========================================================
-- chat_messages
-- =========================================================
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  content text not null,
  created_at timestamptz not null default now()
);
alter table public.chat_messages enable row level security;
create index chat_messages_user_created_idx on public.chat_messages(user_id, created_at);

create policy "chat_select_own" on public.chat_messages for select to authenticated using (auth.uid() = user_id);
create policy "chat_insert_own" on public.chat_messages for insert to authenticated with check (auth.uid() = user_id);
create policy "chat_delete_own" on public.chat_messages for delete to authenticated using (auth.uid() = user_id);

-- =========================================================
-- checklist_completions
-- =========================================================
create table public.checklist_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_key text not null,
  section text not null check (section in ('morning','evening','night')),
  completed_date date not null default current_date,
  created_at timestamptz not null default now(),
  unique (user_id, item_key, completed_date)
);
alter table public.checklist_completions enable row level security;
create index checklist_user_date_idx on public.checklist_completions(user_id, completed_date);

create policy "checklist_select_own" on public.checklist_completions for select to authenticated using (auth.uid() = user_id);
create policy "checklist_insert_own" on public.checklist_completions for insert to authenticated with check (auth.uid() = user_id);
create policy "checklist_delete_own" on public.checklist_completions for delete to authenticated using (auth.uid() = user_id);

-- =========================================================
-- diet_plans
-- =========================================================
create table public.diet_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_type text not null,
  breakfast text not null,
  lunch text not null,
  snack text not null,
  dinner text not null,
  notes text,
  created_at timestamptz not null default now()
);
alter table public.diet_plans enable row level security;
create index diet_user_idx on public.diet_plans(user_id, created_at desc);

create policy "diet_select_own" on public.diet_plans for select to authenticated using (auth.uid() = user_id);
create policy "diet_insert_own" on public.diet_plans for insert to authenticated with check (auth.uid() = user_id);
create policy "diet_delete_own" on public.diet_plans for delete to authenticated using (auth.uid() = user_id);

-- =========================================================
-- doctors (public read)
-- =========================================================
create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  specialty text not null,
  experience_years int not null default 0,
  rating numeric(2,1) not null default 4.8,
  image_url text,
  bio text,
  created_at timestamptz not null default now()
);
alter table public.doctors enable row level security;

create policy "doctors_public_read" on public.doctors for select to anon, authenticated using (true);

-- =========================================================
-- bookings
-- =========================================================
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  slot_time timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed','cancelled')),
  created_at timestamptz not null default now(),
  unique (doctor_id, slot_time)
);
alter table public.bookings enable row level security;
create index bookings_user_idx on public.bookings(user_id, slot_time desc);
create index bookings_doctor_slot_idx on public.bookings(doctor_id, slot_time);

create policy "bookings_select_own" on public.bookings for select to authenticated using (auth.uid() = user_id);
create policy "bookings_insert_own" on public.bookings for insert to authenticated with check (auth.uid() = user_id);
create policy "bookings_update_own" on public.bookings for update to authenticated using (auth.uid() = user_id);

-- Public read of taken slot times only (so UI can disable taken slots without leaking who booked)
create or replace view public.booked_slots as
  select doctor_id, slot_time from public.bookings where status = 'confirmed';
grant select on public.booked_slots to anon, authenticated;

-- =========================================================
-- products (public catalog)
-- =========================================================
create table public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null,
  category text not null,
  condition_tags text[] not null default '{}'::text[],
  price int not null,
  image_url text,
  description text,
  created_at timestamptz not null default now()
);
alter table public.products enable row level security;
create policy "products_public_read" on public.products for select to anon, authenticated using (true);

-- =========================================================
-- Storage bucket: scalp-images (private)
-- =========================================================
insert into storage.buckets (id, name, public)
values ('scalp-images','scalp-images', false)
on conflict (id) do nothing;

create policy "scalp_images_owner_read" on storage.objects
  for select to authenticated
  using (bucket_id = 'scalp-images' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "scalp_images_owner_insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'scalp-images' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "scalp_images_owner_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'scalp-images' and auth.uid()::text = (storage.foldername(name))[1]);
