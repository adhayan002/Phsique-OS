-- Physique OS Supabase Migration
-- Creates restored tables for meals, inventory, and ensures existing tables exist

-- Enable UUID extension if not already enabled
create extension if not exists "uuid-ossp";

-- ============================================
-- USER PROTOCOLS (stores full protocol JSON)
-- ============================================
create table if not exists public.user_protocols (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  protocol jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create index if not exists idx_user_protocols_user_id on public.user_protocols(user_id);

alter table public.user_protocols enable row level security;

drop policy if exists "Users can view own protocol" on public.user_protocols;
create policy "Users can view own protocol"
  on public.user_protocols for select
  using (auth.uid() = user_id);

drop policy if exists "Users can upsert own protocol" on public.user_protocols;
create policy "Users can upsert own protocol"
  on public.user_protocols for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own protocol" on public.user_protocols;
create policy "Users can update own protocol"
  on public.user_protocols for update
  using (auth.uid() = user_id);

-- ============================================
-- EXERCISES (individual exercise rows)
-- ============================================
create table if not exists public.exercises (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  sets integer not null default 3,
  reps text not null default '8-10',
  target_weight text not null default '',
  muscles text[] not null default '{}',
  day_key text not null default 'Mon',
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_exercises_user_id on public.exercises(user_id);
create index if not exists idx_exercises_day_key on public.exercises(day_key);

alter table public.exercises enable row level security;

drop policy if exists "Users can view own exercises" on public.exercises;
create policy "Users can view own exercises"
  on public.exercises for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own exercises" on public.exercises;
create policy "Users can insert own exercises"
  on public.exercises for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own exercises" on public.exercises;
create policy "Users can update own exercises"
  on public.exercises for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete own exercises" on public.exercises;
create policy "Users can delete own exercises"
  on public.exercises for delete
  using (auth.uid() = user_id);

-- ============================================
-- USER SUPPLEMENTS
-- ============================================
create table if not exists public.user_supplements (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  dose text not null default '',
  emoji text not null default '💊',
  created_at timestamptz not null default now()
);

create index if not exists idx_user_supplements_user_id on public.user_supplements(user_id);

alter table public.user_supplements enable row level security;

drop policy if exists "Users can view own supplements" on public.user_supplements;
create policy "Users can view own supplements"
  on public.user_supplements for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own supplements" on public.user_supplements;
create policy "Users can insert own supplements"
  on public.user_supplements for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own supplements" on public.user_supplements;
create policy "Users can delete own supplements"
  on public.user_supplements for delete
  using (auth.uid() = user_id);

-- ============================================
-- USER MEALS (RESTORED)
-- ============================================
create table if not exists public.user_meals (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  emoji text not null default '🍽️',
  time text not null default '',
  category text not null default 'Custom',
  items text not null default '',
  cal integer not null default 0,
  p integer not null default 0,
  c integer not null default 0,
  f integer not null default 0,
  cost integer not null default 0,
  is_custom boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_meals_user_id on public.user_meals(user_id);

alter table public.user_meals enable row level security;

drop policy if exists "Users can view own meals" on public.user_meals;
create policy "Users can view own meals"
  on public.user_meals for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own meals" on public.user_meals;
create policy "Users can insert own meals"
  on public.user_meals for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own meals" on public.user_meals;
create policy "Users can update own meals"
  on public.user_meals for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete own meals" on public.user_meals;
create policy "Users can delete own meals"
  on public.user_meals for delete
  using (auth.uid() = user_id);

-- ============================================
-- USER INVENTORY (RESTORED)
-- ============================================
create table if not exists public.user_inventory (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  emoji text not null default '📦',
  daily_qty text not null default '',
  monthly_qty numeric not null default 1,
  unit text not null default 'kg',
  price_per_unit numeric not null default 0,
  category text not null default 'Custom Grocery',
  protein_per_serving integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_inventory_user_id on public.user_inventory(user_id);

alter table public.user_inventory enable row level security;

drop policy if exists "Users can view own inventory" on public.user_inventory;
create policy "Users can view own inventory"
  on public.user_inventory for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own inventory" on public.user_inventory;
create policy "Users can insert own inventory"
  on public.user_inventory for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own inventory" on public.user_inventory;
create policy "Users can update own inventory"
  on public.user_inventory for update
  using (auth.uid() = user_id);

drop policy if exists "Users can delete own inventory" on public.user_inventory;
create policy "Users can delete own inventory"
  on public.user_inventory for delete
  using (auth.uid() = user_id);

-- ============================================
-- WORKOUT LOGS
-- ============================================
create table if not exists public.workout_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  date text not null,
  exercise_name text not null,
  sets_completed integer not null default 0,
  reps_completed text not null default '',
  weight_used text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_workout_logs_user_date on public.workout_logs(user_id, date);

alter table public.workout_logs enable row level security;

drop policy if exists "Users can view own workout logs" on public.workout_logs;
create policy "Users can view own workout logs"
  on public.workout_logs for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert own workout logs" on public.workout_logs;
create policy "Users can insert own workout logs"
  on public.workout_logs for insert
  with check (auth.uid() = user_id);
