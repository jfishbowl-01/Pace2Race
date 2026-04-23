import { NextRequest, NextResponse } from "next/server";
import { createClient, createServiceClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId, name } = await request.json();

  if (user.id !== userId) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const service = createServiceClient();

  const { data: team, error: teamErr } = await service
    .from("teams")
    .insert({ race_name: "Cambridge Half Marathon", race_date: "2026-11-01" })
    .select()
    .single();

  if (teamErr || !team) {
    return NextResponse.json(
      { error: teamErr?.message ?? "Failed to create team" },
      { status: 500 }
    );
  }

  const { error: athleteErr } = await service.from("athletes").insert({
    id: userId,
    name,
    team_id: team.id,
    role: "chris",
  });

  if (athleteErr) {
    return NextResponse.json({ error: athleteErr.message }, { status: 500 });
  }

  return NextResponse.json({ teamId: team.id });
}
