import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

interface Props {
  params: { token: string };
}

export default async function InvitePage({ params }: Props) {
  const { token } = params;
  const supabase = createClient();

  const { data: invite } = await supabase
    .from("invites")
    .select("*, athletes!invited_by(name)")
    .eq("token", token)
    .single();

  const isValid =
    invite &&
    !invite.used &&
    new Date(invite.expires_at) > new Date();

  if (!isValid) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
        <div className="w-full max-w-sm">
          <div className="text-center mb-8">
            <span className="text-3xl font-bold bg-gradient-to-r from-blue to-green bg-clip-text text-transparent">
              Pace2Race
            </span>
          </div>
          <div className="bg-bg-surface border border-[#1e293b] rounded-2xl p-6 text-center">
            <div className="text-4xl mb-4">⚠️</div>
            <h1 className="text-xl font-semibold text-text-primary mb-2">
              Invalid invite link
            </h1>
            <p className="text-text-secondary text-sm">
              This invite link is invalid or has expired. Ask your partner to
              send a new one.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inviterName = (invite as any).athletes?.name ?? "Your partner";

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <span className="text-3xl font-bold bg-gradient-to-r from-blue to-green bg-clip-text text-transparent">
            Pace2Race
          </span>
        </div>

        <div className="bg-bg-surface border border-[#1e293b] rounded-2xl p-6 text-center">
          <div className="text-4xl mb-4">🏃</div>
          <h1 className="text-xl font-semibold text-text-primary mb-2">
            You&apos;ve been invited!
          </h1>
          <p className="text-text-secondary text-sm mb-6">
            <span className="text-text-primary font-medium">{inviterName}</span>{" "}
            has invited you to train together on Pace2Race.
          </p>

          <Link
            href={`/signup?invite=${token}`}
            className="block w-full bg-blue text-bg-primary font-semibold py-3 rounded-xl text-center min-h-[44px] leading-[44px]"
          >
            Create your account
          </Link>
        </div>
      </div>
    </div>
  );
}
