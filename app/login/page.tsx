"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const supabase = createClient();

    if (mode === "magic") {
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/dashboard` },
      });
      if (error) {
        setError(error.message);
      } else {
        setMagicSent(true);
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setError(error.message);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* Wordmark */}
        <div className="text-center mb-8">
          <span className="text-3xl font-bold bg-gradient-to-r from-blue to-green bg-clip-text text-transparent">
            Pace2Race
          </span>
        </div>

        <div className="bg-bg-surface border border-[#1e293b] rounded-2xl p-6">
          <h1 className="text-xl font-semibold text-text-primary mb-6">
            Log in
          </h1>

          {magicSent ? (
            <div className="text-center py-4">
              <p className="text-text-secondary">
                Check your email — we sent a magic link to{" "}
                <span className="text-text-primary">{email}</span>.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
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

              {mode === "password" && (
                <div>
                  <label className="block text-sm text-text-secondary mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-bg-elevated border border-[#1e293b] rounded-xl px-4 py-3 text-text-primary placeholder-text-muted focus:outline-none focus:border-blue text-sm"
                    placeholder="••••••••"
                  />
                </div>
              )}

              {error && (
                <p className="text-red text-sm">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue text-bg-primary font-semibold py-3 rounded-xl flex items-center justify-center gap-2 disabled:opacity-60 min-h-[44px]"
              >
                {loading ? (
                  <span className="inline-block w-4 h-4 border-2 border-bg-primary border-t-transparent rounded-full animate-spin" />
                ) : mode === "password" ? (
                  "Log in"
                ) : (
                  "Send me a link"
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode(mode === "password" ? "magic" : "password");
                  setError("");
                }}
                className="w-full text-text-muted text-sm py-2 min-h-[44px]"
              >
                {mode === "password"
                  ? "Send me a link instead"
                  : "Use password instead"}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-text-muted text-sm mt-6">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-blue">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
