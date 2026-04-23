-- PacePartner initial schema
-- Two-user couples half-marathon training tracker

-- ============================================================
-- EXTENSIONS
-- ============================================================
create extension if not exists "uuid-ossp";

-- ============================================================
-- TABLES
-- ============================================================

-- Teams: the Chris+Erin unit
create table if not exists teams (
  id          uuid primary key default uuid_generate_v4(),
  race_name   text not null default 'Cambridge Half Marathon',
  race_date   date not null default '2026-11-01',
  created_at  timestamptz not null default now()
);

-- Athletes: user profiles extending auth.users
create table if not exists athletes (
  id                      uuid primary key references auth.users(id) on delete cascade,
  team_id                 uuid references teams(id) on delete set null,
  name                    text not null,
  role                    text check (role in ('chris', 'erin')),
  strava_athlete_id       bigint unique,
  strava_access_token     text,
  strava_refresh_token    text,
  strava_token_expires_at timestamptz,
  last_strava_sync        timestamptz,
  push_subscription       jsonb,
  created_at              timestamptz not null default now(),
  updated_at              timestamptz not null default now()
);

-- Invites: one-time tokens for Erin's onboarding
create table if not exists invites (
  id          uuid primary key default uuid_generate_v4(),
  team_id     uuid not null references teams(id) on delete cascade,
  invited_by  uuid not null references athletes(id) on delete cascade,
  token       text not null unique,
  email       text,
  used        boolean not null default false,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);

-- Training plan workouts: seeded 27-week plans (never user-created)
create table if not exists training_plan_workouts (
  id              uuid primary key default uuid_generate_v4(),
  athlete_id      uuid not null references athletes(id) on delete cascade,
  week_number     int not null check (week_number between 1 and 27),
  day_of_week     int not null check (day_of_week between 0 and 6), -- 0=Sun 6=Sat
  planned_date    date not null,
  workout_type    text not null check (workout_type in ('easy','long','tempo','intervals','strength','rest','race','walk_run')),
  title           text not null,
  description     text,
  distance_miles  numeric(5,2),
  duration_min    int,
  pace_min        text,  -- e.g. '11:30'
  pace_max        text,  -- e.g. '12:30'
  is_joint_run    boolean not null default false,
  completed       boolean not null default false,
  completed_at    timestamptz,
  notes           text,
  created_at      timestamptz not null default now()
);

-- Activities: logged runs (manual or Strava-imported)
create table if not exists activities (
  id                  uuid primary key default uuid_generate_v4(),
  athlete_id          uuid not null references athletes(id) on delete cascade,
  plan_workout_id     uuid references training_plan_workouts(id) on delete set null,
  strava_activity_id  bigint unique,
  activity_date       date not null,
  workout_type        text check (workout_type in ('easy','long','tempo','intervals','strength','rest','race','walk_run')),
  title               text,
  distance_miles      numeric(6,3),
  duration_sec        int,
  avg_pace_sec_mi     int,  -- seconds per mile
  avg_hr              int,
  elevation_ft        numeric(7,1),
  notes               text,
  is_manual           boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- Ankle check-ins: Chris only, private
create table if not exists ankle_checkins (
  id                  uuid primary key default uuid_generate_v4(),
  athlete_id          uuid not null references athletes(id) on delete cascade,
  checkin_date        date not null,
  checkin_type        text not null check (checkin_type in ('pre_run','post_run','rest_day')),
  pain_level          int not null check (pain_level between 0 and 10),
  swelling            boolean not null default false,
  instability         boolean not null default false,
  prehab_completed    boolean not null default false,
  exercises_done      text[] not null default '{}',
  notes               text,
  created_at          timestamptz not null default now()
);

-- Strength sessions
create table if not exists strength_sessions (
  id              uuid primary key default uuid_generate_v4(),
  athlete_id      uuid not null references athletes(id) on delete cascade,
  session_date    date not null,
  duration_min    int,
  exercises       jsonb,  -- [{name, sets, reps, weight_lbs}]
  notes           text,
  created_at      timestamptz not null default now()
);

-- Notification log: audit trail
create table if not exists notification_log (
  id              uuid primary key default uuid_generate_v4(),
  athlete_id      uuid not null references athletes(id) on delete cascade,
  notification_type text not null check (notification_type in ('daily_workout','missed_run','weekly_summary')),
  payload         jsonb,
  sent_at         timestamptz not null default now(),
  success         boolean not null default true,
  error           text
);

-- ============================================================
-- INDEXES
-- ============================================================
create index if not exists idx_plan_workouts_athlete_date
  on training_plan_workouts(athlete_id, planned_date);

create index if not exists idx_activities_athlete_date
  on activities(athlete_id, activity_date);

create index if not exists idx_ankle_checkins_athlete_date
  on ankle_checkins(athlete_id, checkin_date);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

alter table teams enable row level security;
alter table athletes enable row level security;
alter table invites enable row level security;
alter table training_plan_workouts enable row level security;
alter table activities enable row level security;
alter table ankle_checkins enable row level security;
alter table strength_sessions enable row level security;
alter table notification_log enable row level security;

-- ---- teams ----
-- Athletes can read the team they belong to
create policy "athletes can read own team"
  on teams for select
  using (
    id in (select team_id from athletes where id = auth.uid())
  );

-- Only service role can insert teams (done server-side on signup)
create policy "service role can insert teams"
  on teams for insert
  with check (auth.role() = 'service_role');

-- ---- athletes ----
-- Each athlete can read their own row OR their teammate's row (same team_id)
create policy "athletes can read own and partner row"
  on athletes for select
  using (
    id = auth.uid()
    or team_id in (select team_id from athletes where id = auth.uid() and team_id is not null)
  );

create policy "athletes can insert own row"
  on athletes for insert
  with check (id = auth.uid());

create policy "athletes can update own row"
  on athletes for update
  using (id = auth.uid());

-- Service role can update any athlete row (for invite flow)
create policy "service role can update athletes"
  on athletes for update
  using (auth.role() = 'service_role');

-- ---- invites ----
-- Authenticated users can read invites for their team
create policy "athletes can read own team invites"
  on invites for select
  using (
    team_id in (select team_id from athletes where id = auth.uid())
  );

-- Public can read invites by token (for invite validation page — anon)
create policy "public can read invites by token"
  on invites for select
  using (true);

create policy "athletes can create invites for own team"
  on invites for insert
  with check (
    invited_by = auth.uid()
    and team_id in (select team_id from athletes where id = auth.uid())
  );

create policy "service role can update invites"
  on invites for update
  using (auth.role() = 'service_role');

-- ---- training_plan_workouts ----
-- Athletes can read own AND partner's workouts (collaborative visibility)
create policy "athletes can read own and partner workouts"
  on training_plan_workouts for select
  using (
    athlete_id = auth.uid()
    or athlete_id in (
      select a2.id from athletes a1
      join athletes a2 on a2.team_id = a1.team_id and a2.id != a1.id
      where a1.id = auth.uid() and a1.team_id is not null
    )
  );

create policy "athletes can update own workouts"
  on training_plan_workouts for update
  using (athlete_id = auth.uid());

create policy "service role can insert workouts"
  on training_plan_workouts for insert
  with check (auth.role() = 'service_role');

-- ---- activities ----
-- Same pattern as workouts: own + partner readable
create policy "athletes can read own and partner activities"
  on activities for select
  using (
    athlete_id = auth.uid()
    or athlete_id in (
      select a2.id from athletes a1
      join athletes a2 on a2.team_id = a1.team_id and a2.id != a1.id
      where a1.id = auth.uid() and a1.team_id is not null
    )
  );

create policy "athletes can insert own activities"
  on activities for insert
  with check (athlete_id = auth.uid());

create policy "athletes can update own activities"
  on activities for update
  using (athlete_id = auth.uid());

create policy "athletes can delete own activities"
  on activities for delete
  using (athlete_id = auth.uid());

-- ---- ankle_checkins ----
-- PRIVATE to Chris only — no partner visibility
create policy "ankle checkins private to owner"
  on ankle_checkins for select
  using (athlete_id = auth.uid());

create policy "athletes can insert own ankle checkins"
  on ankle_checkins for insert
  with check (athlete_id = auth.uid());

create policy "athletes can update own ankle checkins"
  on ankle_checkins for update
  using (athlete_id = auth.uid());

-- ---- strength_sessions ----
create policy "athletes can read own and partner strength sessions"
  on strength_sessions for select
  using (
    athlete_id = auth.uid()
    or athlete_id in (
      select a2.id from athletes a1
      join athletes a2 on a2.team_id = a1.team_id and a2.id != a1.id
      where a1.id = auth.uid() and a1.team_id is not null
    )
  );

create policy "athletes can insert own strength sessions"
  on strength_sessions for insert
  with check (athlete_id = auth.uid());

create policy "athletes can update own strength sessions"
  on strength_sessions for update
  using (athlete_id = auth.uid());

-- ---- notification_log ----
create policy "athletes can read own notification log"
  on notification_log for select
  using (athlete_id = auth.uid());

create policy "service role can insert notification log"
  on notification_log for insert
  with check (auth.role() = 'service_role');

-- ============================================================
-- UPDATED_AT TRIGGER
-- ============================================================
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger athletes_updated_at
  before update on athletes
  for each row execute function update_updated_at();

create trigger activities_updated_at
  before update on activities
  for each row execute function update_updated_at();
