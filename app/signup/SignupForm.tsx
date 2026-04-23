"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const inviteToken = searchParams.get("invite");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();

    const { data: authData, error: signUpError } =
      await supabase.auth.signUp({ email, password });

    if (signUpError || !authData.user) {
      setError(signUpError?.message ?? "Sign up failed");
      setLoading(false);
      return;
    }

    const userId = authData.user.id;

    if (inviteToken) {
      // Erin's invite flow: validate token and join existing team
      const { data: invite, error: inviteErr } = await supabase
        .from("invites")
        .select("*")
        .eq("token", inviteToken)
        .eq("used", false)
        .single();

      if (inviteErr || !invite) {
        setError("Invite token is invalid or has already been used.");
        setLoading(false);
        return;
      }

      const { error: athleteErr } = await supabase.from("athletes").insert({
        id: userId,
        name,
        team_id: invite.team_id,
        role: "erin",
      });

      if (athleteErr) {
        setError(athleteErr.message);
        setLoading(false);
        return;
      }

      await fetch("/api/invite/use", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: inviteToken }),
      });
    } else {
      // Chris's flow: create team + athlete via service-role API route
      const res = await fetch("/api/auth/create-team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, name }),
      });
      if (!res.ok) {
        const body = await res.json();
        setError(body.error ?? "Failed to create account");
        setLoading(false);
        return;
      }
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-3xl font-bold bg-gradient-to-r from-blue to-green bg-clip-text text-transparent">
            Pace2Race
          </span>
        </div>

        <div className="bg-bg-surface border border-[#1e293b] rounded-2xl p-6">
          <h1 className="text-xl font-semibold text-text-primary mb-2">
            Create account
          </h1>
          {inviteToken && (
            <p className="text-text-secondary text-sm mb-4">
              You&apos;ve been invited to Pace2Race 🏃
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Your name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-bg-elevated border border-[#1e293b] rounded-xl px-4 py-3 text-text-primary placeholder-text-muted focus:outline-none focus:border-blue text-sm"
                placeholder="Chris"
              />
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-bg-elevated border border-[#1e293b] rounded-xl px-4 py-3 text-text-primary placeholder-text-muted focus:outline-none focus:border-blue text-sm"
                placeholder="you@example.com"
              />
            </div>

            <div>
              <label className="block text-sm text-text-secondary mb-1">
                Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-bg-elevated border border-[#1e293b] rounded-xl px-4 py-3 text-text-primary placeholder-text-muted focus:outline-none focus:border-blue text-sm"
                placeholder="Minimum 8 characters"
              />
            </div>

            {error && <p className="text-red text-sm">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue text-bg-primary font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 min-h-[44px]"
            >
              {loading ? (
                <span className="inline-block w-4 h-4 border-2 border-bg-primary border-t-transparent rounded-full animate-spin" />
              ) : (
                "Create account"
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-text-muted text-sm mt-6">
          Already have an account?{" "}
          <Link href="/login" className="text-blue">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
