# CLAUDE.md — Pace2Race

This file is the persistent memory for the Pace2Race project. Read it at the start of every session. Never delete or overwrite it without being asked.

---

## What This App Is

Pace2Race is a couples half-marathon training tracker built for two specific athletes — **Chris** and **Erin** — who are training for the **Cambridge Half Marathon on November 1, 2026** (CambridgeSide, Cambridge MA). It is a private app for two users only. It is not a SaaS product. There is no public signup.

The app has two layers:
- **Individual:** Each athlete has their own training plan, run log, and private data (Chris has an ankle tracker; Erin has a shoe mileage tracker)
- **Collaborative:** They can see each other's progress, recent runs, and plan status

---

## Athlete Profiles

### Chris
- 25M, Cambridge MA
- Goal: Finish Cambridge Half in 2:00–2:20 (first half marathon)
- Starting from 0 miles/week — complete beginner restart
- Has a right ankle lateral sprain history (ligament involved, self-managed, 1+ year ago) — app includes a daily ankle check-in feature
- Mild exercise-induced asthma (cold air trigger)
- Cross-trains: strength training, cycling, mountain biking
- Devices: Whoop wristband, Fitbit, Strava
- Shoes: Brooks running shoes
- `role = 'chris'` in DB

### Erin
- 25F, Cambridge MA
- Goal: Sub-2:00, ideally 1:40–1:50 (has a 2:00 PR from 2 years ago)
- Casual base — occasional 5Ks, returning from training break
- No injuries
- Devices: Fitbit, Strava
- Shoes: New running shoes (getting fitted before training starts)
- `role = 'erin'` in DB

---

## Tech Stack (Locked — Do Not Change)

| Layer | Choice |
|---|---|
| Framework | Next.js 14 App Router |
| Database + Auth | Supabase (Postgres + Supabase Auth) |
| Styling | Tailwind CSS |
| Hosting | Vercel |
| Charts | Recharts |
| Push notifications | web-push (VAPID) |
| Strava | OAuth 2.0 + REST API v3 |
| PWA | next-pwa |

---

## Project Structure

```
/
├── CLAUDE.md                   ← this file
├── app/
│   ├── layout.tsx              ← PWA shell, bottom nav, auth guard
│   ├── dashboard/page.tsx
│   ├── plan/page.tsx
│   ├── progress/page.tsx
│   ├── profile/page.tsx
│   ├── login/page.tsx
│   ├── signup/page.tsx
│   ├── invite/[token]/page.tsx
│   └── api/
│       ├── strava/
│       │   ├── callback/route.ts
│       │   └── sync/route.ts
│       ├── push/
│       │   ├── subscribe/route.ts
│       │   └── send/route.ts
│       └── invite/
│           ├── create/route.ts
│           └── [token]/route.ts
├── components/
│   ├── dashboard/
│   ├── plan/
│   ├── modals/
│   └── ui/
│       ├── BottomNav.tsx
│       ├── InstallPromptBanner.tsx
│       └── ...
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   ├── server.ts
│   │   └── types.ts
│   ├── strava.ts
│   ├── push.ts
│   └── utils.ts
├── hooks/
│   └── useUser.ts
├── scripts/
│   └── seed-training-plans.ts
├── supabase/
│   └── migrations/
│       └── 001_initial_schema.sql
├── public/
│   ├── manifest.json
│   ├── icon-192.png
│   └── icon-512.png
└── .env.local
```

---

## Design System

### Dark theme only. Never add a light mode.

```css
--bg-primary:    #0a0a0f
--bg-surface:    #0f172a
--bg-elevated:   #1e293b
--border:        #1e293b
--text-primary:  #f1f5f9
--text-secondary:#94a3b8
--text-muted:    #64748b
--blue:          #60a5fa    /* Erin's color; also primary accent */
--green:         #4ade80    /* Chris's color; easy runs */
--orange:        #f97316    /* tempo workouts */
--red:           #f43f5e    /* intervals */
--purple:        #a78bfa    /* taper; strength */
--gold:          #fbbf24    /* race day */
--slate:         #334155    /* rest days */
```

### Workout type → color mapping
```ts
export const WORKOUT_COLORS = {
  easy:       '#4ade80',
  long:       '#60a5fa',
  tempo:      '#f97316',
  intervals:  '#f43f5e',
  strength:   '#a78bfa',
  rest:       '#334155',
  race:       '#fbbf24',
  walk_run:   '#94a3b8',
} as const;
```

### Athlete color mapping
```ts
export const ATHLETE_COLORS = {
  chris: '#4ade80',
  erin:  '#60a5fa',
} as const;
```

### Mobile-first. Primary target: iPhone Safari PWA.
- Touch targets minimum 44×44px
- Bottom sheets instead of centered modals
- Bottom navigation (safe area insets applied)
- No hover-only interactions

---

## Database Schema

Full schema in `supabase/migrations/001_initial_schema.sql`. Tables: `teams`, `athletes`, `invites`, `training_plan_workouts`, `activities`, `ankle_checkins`, `strength_sessions`, `notification_log`.

### Critical business rules
- `athletes.role` is `'chris'` or `'erin'` — use this to conditionally render features
- `training_plan_workouts.planned_date` is the canonical date
- `activities.strava_activity_id` has a UNIQUE constraint — upsert on it
- `ankle_checkins` are private to Chris — RLS enforced
- `athletes.team_id` links the two users

---

## Authentication Flow

1. Chris signs up → creates `teams` row → creates `athletes` row → generates invite token
2. Invite link: `/invite/[token]`
3. Erin opens link → validates → signs up → auto-joins Chris's team
4. Both have `team_id` pointing to same row

---

## Strava Integration

Pull-on-open sync (not webhooks). Check `last_strava_sync` on dashboard mount; sync if null or >30 min old. Upsert into `activities` on `strava_activity_id`. Scope: `activity:read`.

---

## Push Notifications

VAPID keys in env. Subscription stored as JSONB in `athletes.push_subscription`. Types: `daily_workout` (6:30 AM), `missed_run` (8 PM), `weekly_summary` (Sun 7 PM).

---

## Training Plan Rules

27-week plan. Phases: Return to run (1–4), Base (5–10), Build (11–18), Peak (19–24), Taper (25–27).

### Pace zones
```ts
// Chris (target 2:10)
CHRIS_PACES = { easy: '11:30–12:30', long_run: '11:00–12:00', tempo: '9:05–9:20', intervals: '8:00–8:30' }
// Erin (target 1:45)
ERIN_PACES  = { easy: '9:30–10:15',  long_run: '9:05–9:45',   tempo: '7:35–7:45', intervals: '7:00–7:10' }
```

---

## Ankle Tracker (Chris only)

Dashboard pill → bottom sheet modal → trend chart on Progress tab.
Fields: `checkin_type`, `pain_level` (0–10), `swelling`, `instability`, `prehab_completed`, `exercises_done`, `notes`.
Red flag: pain ≥ 6 OR instability = true → warning card on dashboard.

---

## Key Rules — Never Violate These

1. Never show Erin's data as Chris's or vice versa. Filter by `athlete_id = auth.uid()`.
2. Ankle data is completely private to Chris. No partner visibility. RLS enforced.
3. Training plans are seeded, not user-created. No add/delete, only complete/notes/swap.
4. Strava sync is additive and non-destructive.
5. Never overwrite user notes on a Strava-synced activity.
6. Race date is November 1, 2026. Hardcoded everywhere.
7. Always use bottom sheets, never centered modal dialogs.
8. All API routes must verify `auth.uid()` matches the resource being accessed.

---

## Supabase Project

- **Project ID:** `sdpxebbfnbotzytsakvy`
- **URL:** `https://sdpxebbfnbotzytsakvy.supabase.co`

---

## Environment Variables

```bash
NEXT_PUBLIC_SUPABASE_URL=https://sdpxebbfnbotzytsakvy.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=          # anon/public key from Supabase dashboard
SUPABASE_SERVICE_ROLE_KEY=              # service_role key (secret) from Supabase dashboard

STRAVA_CLIENT_ID=
STRAVA_CLIENT_SECRET=
NEXT_PUBLIC_STRAVA_REDIRECT_URI=https://yourdomain.vercel.app/api/strava/callback

NEXT_PUBLIC_VAPID_PUBLIC_KEY=
VAPID_PRIVATE_KEY=
VAPID_SUBJECT=mailto:csuryo55@gmail.com

NEXT_PUBLIC_APP_URL=https://yourdomain.vercel.app
```

---

## What Has Been Done (Update This Each Sprint)

- [x] Full product spec defined (April 23, 2026)
- [x] 27-week training plans researched and structured
- [x] Database schema designed
- [x] Design system defined
- [x] Sprint 1: Foundation + Auth — COMPLETE (April 23, 2026)
  - Next.js 14 + Tailwind v3 + next-pwa bootstrapped
  - Supabase schema written (`001_initial_schema.sql`)
  - Auth pages (login/signup/invite flow) built
  - Bottom nav, PWA manifest, install prompt banner
  - `npm run build` passes with 0 errors
  - **Remaining:** fill in .env.local keys, run `supabase db push`, push to GitHub, deploy Vercel
- [ ] Sprint 2: Training Plans
- [ ] Sprint 3: Dashboard
- [ ] Sprint 4: Run Logging + Strava
- [ ] Sprint 5: Ankle Tracker
- [ ] Sprint 6: Progress + Notifications
- [ ] Sprint 7: Polish + Strength Log
