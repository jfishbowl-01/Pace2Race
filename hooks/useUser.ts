"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { AthleteRow } from "@/lib/supabase/types";

export function useUser() {
  const [athlete, setAthlete] = useState<AthleteRow | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    async function fetchAthlete() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setAthlete(null);
        setLoading(false);
        return;
      }

      const { data } = await supabase
        .from("athletes")
        .select("*")
        .eq("id", user.id)
        .single();

      setAthlete(data ?? null);
      setLoading(false);
    }

    fetchAthlete();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      fetchAthlete();
    });

    return () => subscription.unsubscribe();
  }, []);

  return { athlete, loading };
}
