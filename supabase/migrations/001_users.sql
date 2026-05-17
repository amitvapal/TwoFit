-- TwoFit core schema
-- Tables: users, measurements, workout_schedules, gym_locations
-- RLS: users can only read/write their own rows

create extension if not exists "uuid-ossp";

-- ===== users =====
create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  created_at timestamptz not null default now(),
  age integer,
  experience_level text check (experience_level in ('beginner', 'some', 'experienced')),
  goal_type text check (goal_type in ('fat_loss', 'muscle_gain', 'recomp')),
  target_weight_lbs numeric,
  starting_weight_lbs numeric,
  height_inches numeric,
  bmr_calculated_cal integer,
  subscription_status text,
  trial_ends_at timestamptz,
  onboarding_completed boolean not null default false,
  ed_screening_passed boolean not null default false,
  timezone text
);

alter table public.users enable row level security;

create policy "users_select_own"
  on public.users for select
  using (auth.uid() = id);

create policy "users_insert_own"
  on public.users for insert
  with check (auth.uid() = id);

create policy "users_update_own"
  on public.users for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ===== measurements (time-series) =====
create table if not exists public.measurements (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  weight_lbs numeric,
  waist_in numeric,
  chest_in numeric,
  hips_in numeric,
  arms_in numeric,
  thighs_in numeric
);

create index if not exists measurements_user_recorded_idx
  on public.measurements (user_id, recorded_at desc);

alter table public.measurements enable row level security;

create policy "measurements_select_own"
  on public.measurements for select
  using (auth.uid() = user_id);

create policy "measurements_insert_own"
  on public.measurements for insert
  with check (auth.uid() = user_id);

create policy "measurements_update_own"
  on public.measurements for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "measurements_delete_own"
  on public.measurements for delete
  using (auth.uid() = user_id);

-- ===== workout_schedules =====
create table if not exists public.workout_schedules (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  day_of_week integer not null check (day_of_week between 0 and 6),
  start_time time not null,
  end_time time not null,
  workout_day text check (workout_day in ('A', 'B', 'C'))
);

create index if not exists workout_schedules_user_idx
  on public.workout_schedules (user_id);

alter table public.workout_schedules enable row level security;

create policy "workout_schedules_select_own"
  on public.workout_schedules for select
  using (auth.uid() = user_id);

create policy "workout_schedules_insert_own"
  on public.workout_schedules for insert
  with check (auth.uid() = user_id);

create policy "workout_schedules_update_own"
  on public.workout_schedules for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "workout_schedules_delete_own"
  on public.workout_schedules for delete
  using (auth.uid() = user_id);

-- ===== gym_locations =====
create table if not exists public.gym_locations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text,
  latitude double precision not null,
  longitude double precision not null,
  radius_meters integer not null default 150,
  is_primary boolean not null default false
);

create index if not exists gym_locations_user_idx
  on public.gym_locations (user_id);

alter table public.gym_locations enable row level security;

create policy "gym_locations_select_own"
  on public.gym_locations for select
  using (auth.uid() = user_id);

create policy "gym_locations_insert_own"
  on public.gym_locations for insert
  with check (auth.uid() = user_id);

create policy "gym_locations_update_own"
  on public.gym_locations for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "gym_locations_delete_own"
  on public.gym_locations for delete
  using (auth.uid() = user_id);
