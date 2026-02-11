-- Create profiles table that extends auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  handle text unique not null,
  avatar text not null,
  witnesses integer default 0,
  session_state text default 'IDLE' check (session_state in ('IDLE', 'ACTIVE', 'LOGGING')),
  session_start_time bigint,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Create logs table to track daily completions
create table if not exists public.logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  completed boolean not null default false,
  created_at timestamptz default now(),
  unique(user_id, date)
);

-- Create activities table for the feed
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  user_name text not null,
  user_handle text not null,
  user_avatar text not null,
  type text not null check (type in ('SUCCESS', 'FAILURE', 'START')),
  title text not null,
  date date not null,
  time_str text not null,
  timestamp bigint not null,
  witness_count integer default 0,
  evidence text,
  delta text,
  next text,
  duration integer,
  created_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.logs enable row level security;
alter table public.activities enable row level security;

-- Profiles policies (users can read all profiles but only update their own)
create policy "profiles_select_all" 
  on public.profiles for select 
  using (true);

create policy "profiles_insert_own" 
  on public.profiles for insert 
  with check (auth.uid() = id);

create policy "profiles_update_own" 
  on public.profiles for update 
  using (auth.uid() = id);

create policy "profiles_delete_own" 
  on public.profiles for delete 
  using (auth.uid() = id);

-- Logs policies (users can only manage their own logs)
create policy "logs_select_own" 
  on public.logs for select 
  using (auth.uid() = user_id);

create policy "logs_insert_own" 
  on public.logs for insert 
  with check (auth.uid() = user_id);

create policy "logs_update_own" 
  on public.logs for update 
  using (auth.uid() = user_id);

create policy "logs_delete_own" 
  on public.logs for delete 
  using (auth.uid() = user_id);

-- Activities policies (everyone can read, but only owner can create/update/delete)
create policy "activities_select_all" 
  on public.activities for select 
  using (true);

create policy "activities_insert_own" 
  on public.activities for insert 
  with check (auth.uid() = user_id);

create policy "activities_update_all" 
  on public.activities for update 
  using (true);

create policy "activities_delete_own" 
  on public.activities for delete 
  using (auth.uid() = user_id);

-- Create function to auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, handle, avatar)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', 'User'),
    coalesce(new.raw_user_meta_data ->> 'handle', '@user_' || substring(new.id::text, 1, 8)),
    coalesce(new.raw_user_meta_data ->> 'avatar', 'https://api.dicebear.com/7.x/avataaars/svg?seed=' || new.id::text)
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

-- Create trigger to auto-create profile on user signup
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Create indexes for better performance
create index if not exists idx_logs_user_date on public.logs(user_id, date desc);
create index if not exists idx_activities_timestamp on public.activities(timestamp desc);
create index if not exists idx_activities_user on public.activities(user_id);
