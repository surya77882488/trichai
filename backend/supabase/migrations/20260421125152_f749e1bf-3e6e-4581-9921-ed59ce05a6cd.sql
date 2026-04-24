-- Fix function search_path
create or replace function public.tg_set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Drop the security-definer view; instead allow public read of bookings
-- restricted to the slot info only. We do that with a column-level grant via
-- a policy on bookings AND a separate policy. Simpler path: keep bookings
-- private and expose taken slots via a SECURITY INVOKER stable function.
drop view if exists public.booked_slots;

create or replace function public.get_booked_slots(p_doctor_id uuid)
returns table(slot_time timestamptz)
language sql
stable
security invoker
set search_path = public
as $$
  select slot_time from public.bookings
  where doctor_id = p_doctor_id and status = 'confirmed';
$$;

-- Allow anonymous + authenticated to read taken slots via this function
-- We need an RLS policy that grants SELECT on bookings rows, BUT only the
-- slot_time + doctor_id. Since column-level RLS is not granular, we instead
-- add a permissive policy that exposes only what the function returns.
-- Function uses SECURITY INVOKER so caller's RLS applies. To make that work
-- for anyone, add a public read policy that reveals only slot_time/doctor_id
-- via the function — but RLS is row-level not column-level. Acceptable
-- compromise: add a public read policy on bookings limited to confirmed rows.
-- Bookings table has no PII besides user_id; we are okay with exposing
-- (doctor_id, slot_time, user_id) for confirmed bookings is NOT okay.
--
-- Better: keep bookings private, and rely on the edge / server function
-- approach. We'll instead keep a denormalized public table.

create table if not exists public.taken_slots (
  doctor_id uuid not null references public.doctors(id) on delete cascade,
  slot_time timestamptz not null,
  primary key (doctor_id, slot_time)
);
alter table public.taken_slots enable row level security;
create policy "taken_slots_public_read" on public.taken_slots
  for select to anon, authenticated using (true);

-- Keep taken_slots in sync with bookings via trigger
create or replace function public.sync_taken_slots()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    if new.status = 'confirmed' then
      insert into public.taken_slots(doctor_id, slot_time)
      values (new.doctor_id, new.slot_time)
      on conflict do nothing;
    end if;
    return new;
  elsif (tg_op = 'UPDATE') then
    if new.status = 'confirmed' and (old.status is distinct from 'confirmed') then
      insert into public.taken_slots(doctor_id, slot_time)
      values (new.doctor_id, new.slot_time)
      on conflict do nothing;
    elsif new.status <> 'confirmed' and old.status = 'confirmed' then
      delete from public.taken_slots
      where doctor_id = old.doctor_id and slot_time = old.slot_time;
    end if;
    return new;
  elsif (tg_op = 'DELETE') then
    delete from public.taken_slots
    where doctor_id = old.doctor_id and slot_time = old.slot_time;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists bookings_sync_taken on public.bookings;
create trigger bookings_sync_taken
  after insert or update or delete on public.bookings
  for each row execute function public.sync_taken_slots();

-- Drop helper function not needed
drop function if exists public.get_booked_slots(uuid);
