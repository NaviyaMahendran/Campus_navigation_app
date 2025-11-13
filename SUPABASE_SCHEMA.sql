-- Events
create table if not exists public.events (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  date date not null,
  time text not null,
  location text,
  location_lat double precision,
  location_lng double precision,
  today boolean default false,
  created_at timestamp with time zone default now()
);

-- Lost & Found
create table if not exists public.lost_found_items (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  last_seen_near text not null,
  created_by text,
  user_id text,
  user_email text,
  created_at timestamp with time zone default now()
);

-- Locations (simple list for Home and Admin)
create table if not exists public.locations (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  subtitle text not null,
  description text,
  created_at timestamp with time zone default now()
);

-- Rooms
create table if not exists public.rooms (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  building text not null,
  floor text not null,
  capacity integer not null,
  type text not null,
  equipment text[] default '{}',
  is_available boolean default true
);

-- Courses
create table if not exists public.courses (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  instructor text not null,
  department text not null,
  credits integer not null,
  description text,
  max_students integer not null,
  current_students integer not null default 0
);

-- Timeslots
create table if not exists public.timeslots (
  id uuid default gen_random_uuid() primary key,
  start_time text not null,
  end_time text not null,
  day text not null check (day in ('Monday','Tuesday','Wednesday','Thursday','Friday')),
  room_id uuid references public.rooms(id) on delete set null,
  course_id uuid references public.courses(id) on delete set null,
  instructor_id text,
  type text not null check (type in ('lecture','lab','tutorial','exam','meeting')),
  is_booked boolean default false,
  booking_date date,
  booked_by text
);

-- Basic RLS
alter table public.events enable row level security;
alter table public.lost_found_items enable row level security;
alter table public.rooms enable row level security;
alter table public.courses enable row level security;
alter table public.timeslots enable row level security;
alter table public.locations enable row level security;

-- Public read policies (Postgres doesn't support IF NOT EXISTS for policies)
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'events' and policyname = 'Public read events'
  ) then
    create policy "Public read events" on public.events for select using (true);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'lost_found_items' and policyname = 'Public read lost_found'
  ) then
    create policy "Public read lost_found" on public.lost_found_items for select using (true);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'rooms' and policyname = 'Public read rooms'
  ) then
    create policy "Public read rooms" on public.rooms for select using (true);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'courses' and policyname = 'Public read courses'
  ) then
    create policy "Public read courses" on public.courses for select using (true);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'timeslots' and policyname = 'Public read timeslots'
  ) then
    create policy "Public read timeslots" on public.timeslots for select using (true);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'locations' and policyname = 'Public read locations'
  ) then
    create policy "Public read locations" on public.locations for select using (true);
  end if;
end $$;

-- Authenticated write policies (simplified) with guards
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='events' and policyname='Auth write events'
  ) then
    create policy "Auth write events" on public.events for insert with check (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='events' and policyname='Auth write events update'
  ) then
    create policy "Auth write events update" on public.events for update using (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='events' and policyname='Auth write events delete'
  ) then
    create policy "Auth write events delete" on public.events for delete using (auth.role() = 'authenticated');
  end if;
end $$;


do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='lost_found_items' and policyname='Auth write lost_found'
  ) then
    create policy "Auth write lost_found" on public.lost_found_items for insert with check (auth.role() = 'authenticated');
  end if;
end $$;

-- Allow anonymous students to post to lost_found_items (insert-only)
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='lost_found_items' and policyname='Anon insert lost_found'
  ) then
    create policy "Anon insert lost_found" on public.lost_found_items for insert with check (true);
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='lost_found_items' and policyname='Auth write lost_found update'
  ) then
    create policy "Auth write lost_found update" on public.lost_found_items for update using (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='lost_found_items' and policyname='Auth write lost_found delete'
  ) then
    create policy "Auth write lost_found delete" on public.lost_found_items for delete using (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='rooms' and policyname='Auth write rooms'
  ) then
    create policy "Auth write rooms" on public.rooms for insert with check (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='rooms' and policyname='Auth write rooms update'
  ) then
    create policy "Auth write rooms update" on public.rooms for update using (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='rooms' and policyname='Auth write rooms delete'
  ) then
    create policy "Auth write rooms delete" on public.rooms for delete using (auth.role() = 'authenticated');
  end if;
end $$;


do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='courses' and policyname='Auth write courses'
  ) then
    create policy "Auth write courses" on public.courses for insert with check (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='courses' and policyname='Auth write courses update'
  ) then
    create policy "Auth write courses update" on public.courses for update using (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='courses' and policyname='Auth write courses delete'
  ) then
    create policy "Auth write courses delete" on public.courses for delete using (auth.role() = 'authenticated');
  end if;
end $$;


do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='timeslots' and policyname='Auth write timeslots'
  ) then
    create policy "Auth write timeslots" on public.timeslots for insert with check (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='timeslots' and policyname='Auth write timeslots update'
  ) then
    create policy "Auth write timeslots update" on public.timeslots for update using (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='timeslots' and policyname='Auth write timeslots delete'
  ) then
    create policy "Auth write timeslots delete" on public.timeslots for delete using (auth.role() = 'authenticated');
  end if;
end $$;


-- Locations write policies (admin)
do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='locations' and policyname='Auth write locations insert'
  ) then
    create policy "Auth write locations insert" on public.locations for insert with check (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='locations' and policyname='Auth write locations update'
  ) then
    create policy "Auth write locations update" on public.locations for update using (auth.role() = 'authenticated');
  end if;
end $$;

do $$ begin
  if not exists (
    select 1 from pg_policies where schemaname='public' and tablename='locations' and policyname='Auth write locations delete'
  ) then
    create policy "Auth write locations delete" on public.locations for delete using (auth.role() = 'authenticated');
  end if;
end $$;



