"use client";

import { useUser } from "@/hooks/useUser";

export default function ProfilePage() {
  const { athlete, loading } = useUser();

  return (
    <main className="min-h-screen bg-bg-primary pb-24 px-4 pt-8">
      <h1 className="text-xl font-semibold text-text-primary mb-6">Profile</h1>

      {loading ? (
        <div className="flex justify-center pt-12">
          <span className="inline-block w-6 h-6 border-2 border-blue border-t-transparent rounded-full animate-spin" />
        </div>
      ) : athlete ? (
        <div className="bg-bg-surface border border-[#1e293b] rounded-2xl p-5 space-y-3">
          <div>
            <p className="text-text-muted text-xs mb-1">Name</p>
            <p className="text-text-primary font-medium">{athlete.name}</p>
          </div>
          <div>
            <p className="text-text-muted text-xs mb-1">Role</p>
            <p className="text-text-primary capitalize">
              {athlete.role ?? "—"}
            </p>
          </div>
          <p className="text-text-muted text-sm pt-2">More coming soon</p>
        </div>
      ) : (
        <p className="text-text-muted text-sm">No profile found.</p>
      )}
    </main>
  );
}
