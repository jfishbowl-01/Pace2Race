// Auto-generated types placeholder.
// After setting up Supabase, run:
//   npx supabase gen types typescript --project-id <ref> > lib/supabase/types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      teams: {
        Row: {
          id: string;
          race_name: string;
          race_date: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          race_name?: string;
          race_date?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          race_name?: string;
          race_date?: string;
          created_at?: string;
        };
      };
      athletes: {
        Row: {
          id: string;
          team_id: string | null;
          name: string;
          role: "chris" | "erin" | null;
          strava_athlete_id: number | null;
          strava_access_token: string | null;
          strava_refresh_token: string | null;
          strava_token_expires_at: string | null;
          last_strava_sync: string | null;
          push_subscription: Json | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          team_id?: string | null;
          name: string;
          role?: "chris" | "erin" | null;
          strava_athlete_id?: number | null;
          strava_access_token?: string | null;
          strava_refresh_token?: string | null;
          strava_token_expires_at?: string | null;
          last_strava_sync?: string | null;
          push_subscription?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string | null;
          name?: string;
          role?: "chris" | "erin" | null;
          strava_athlete_id?: number | null;
          strava_access_token?: string | null;
          strava_refresh_token?: string | null;
          strava_token_expires_at?: string | null;
          last_strava_sync?: string | null;
          push_subscription?: Json | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      invites: {
        Row: {
          id: string;
          team_id: string;
          invited_by: string;
          token: string;
          email: string | null;
          used: boolean;
          expires_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          team_id: string;
          invited_by: string;
          token: string;
          email?: string | null;
          used?: boolean;
          expires_at: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          team_id?: string;
          invited_by?: string;
          token?: string;
          email?: string | null;
          used?: boolean;
          expires_at?: string;
          created_at?: string;
        };
      };
      training_plan_workouts: {
        Row: {
          id: string;
          athlete_id: string;
          week_number: number;
          day_of_week: number;
          planned_date: string;
          workout_type: WorkoutType;
          title: string;
          description: string | null;
          distance_miles: number | null;
          duration_min: number | null;
          pace_min: string | null;
          pace_max: string | null;
          is_joint_run: boolean;
          completed: boolean;
          completed_at: string | null;
          notes: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["training_plan_workouts"]["Row"],
          "id" | "created_at"
        > & { id?: string; created_at?: string };
        Update: Partial<
          Database["public"]["Tables"]["training_plan_workouts"]["Insert"]
        >;
      };
      activities: {
        Row: {
          id: string;
          athlete_id: string;
          plan_workout_id: string | null;
          strava_activity_id: number | null;
          activity_date: string;
          workout_type: WorkoutType | null;
          title: string | null;
          distance_miles: number | null;
          duration_sec: number | null;
          avg_pace_sec_mi: number | null;
          avg_hr: number | null;
          elevation_ft: number | null;
          notes: string | null;
          is_manual: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["activities"]["Row"],
          "id" | "created_at" | "updated_at"
        > & { id?: string; created_at?: string; updated_at?: string };
        Update: Partial<
          Database["public"]["Tables"]["activities"]["Insert"]
        >;
      };
      ankle_checkins: {
        Row: {
          id: string;
          athlete_id: string;
          checkin_date: string;
          checkin_type: "pre_run" | "post_run" | "rest_day";
          pain_level: number;
          swelling: boolean;
          instability: boolean;
          prehab_completed: boolean;
          exercises_done: string[];
          notes: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["ankle_checkins"]["Row"],
          "id" | "created_at"
        > & { id?: string; created_at?: string };
        Update: Partial<
          Database["public"]["Tables"]["ankle_checkins"]["Insert"]
        >;
      };
      strength_sessions: {
        Row: {
          id: string;
          athlete_id: string;
          session_date: string;
          duration_min: number | null;
          exercises: Json | null;
          notes: string | null;
          created_at: string;
        };
        Insert: Omit<
          Database["public"]["Tables"]["strength_sessions"]["Row"],
          "id" | "created_at"
        > & { id?: string; created_at?: string };
        Update: Partial<
          Database["public"]["Tables"]["strength_sessions"]["Insert"]
        >;
      };
      notification_log: {
        Row: {
          id: string;
          athlete_id: string;
          notification_type: "daily_workout" | "missed_run" | "weekly_summary";
          payload: Json | null;
          sent_at: string;
          success: boolean;
          error: string | null;
        };
        Insert: Omit<
          Database["public"]["Tables"]["notification_log"]["Row"],
          "id" | "sent_at"
        > & { id?: string; sent_at?: string };
        Update: Partial<
          Database["public"]["Tables"]["notification_log"]["Insert"]
        >;
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};

export type WorkoutType =
  | "easy"
  | "long"
  | "tempo"
  | "intervals"
  | "strength"
  | "rest"
  | "race"
  | "walk_run";

export type AthleteRow =
  Database["public"]["Tables"]["athletes"]["Row"];
export type TeamRow =
  Database["public"]["Tables"]["teams"]["Row"];
export type InviteRow =
  Database["public"]["Tables"]["invites"]["Row"];
export type TrainingPlanWorkoutRow =
  Database["public"]["Tables"]["training_plan_workouts"]["Row"];
export type ActivityRow =
  Database["public"]["Tables"]["activities"]["Row"];
export type AnkleCheckinRow =
  Database["public"]["Tables"]["ankle_checkins"]["Row"];
