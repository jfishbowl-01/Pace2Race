export const WORKOUT_COLORS = {
  easy: "#4ade80",
  long: "#60a5fa",
  tempo: "#f97316",
  intervals: "#f43f5e",
  strength: "#a78bfa",
  rest: "#334155",
  race: "#fbbf24",
  walk_run: "#94a3b8",
} as const;

export const ATHLETE_COLORS = {
  chris: "#4ade80",
  erin: "#60a5fa",
} as const;

export const CHRIS_PACES = {
  easy: { min: "11:30", max: "12:30" },
  long_run: { min: "11:00", max: "12:00" },
  marathon: { min: "9:55", max: "9:55" },
  tempo: { min: "9:05", max: "9:20" },
  intervals: { min: "8:00", max: "8:30" },
} as const;

export const ERIN_PACES = {
  easy: { min: "9:30", max: "10:15" },
  long_run: { min: "9:05", max: "9:45" },
  marathon: { min: "8:00", max: "8:00" },
  tempo: { min: "7:35", max: "7:45" },
  intervals: { min: "7:00", max: "7:10" },
} as const;

export const ANKLE_EXERCISES = [
  "Calf raises (double leg)",
  "Calf raises (single leg)",
  "Band eversion (30 reps)",
  "Band dorsiflexion (30 reps)",
  "Single-leg balance eyes open (30 sec)",
  "Single-leg balance eyes closed (20 sec)",
  "Wobble board circles (5×40 sec)",
  "Y-balance reaches (5 reps × 3 directions)",
  "Lateral hops (3×10)",
  "Toe yoga (10 reps)",
  "Short-foot drill (10 reps)",
  "A-skips (2×20m)",
] as const;

export const RACE_DATE = new Date("2026-11-01");

export function daysUntilRace(): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const race = new Date(RACE_DATE);
  race.setHours(0, 0, 0, 0);
  return Math.ceil((race.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatPace(secPerMile: number): string {
  const min = Math.floor(secPerMile / 60);
  const sec = secPerMile % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}
