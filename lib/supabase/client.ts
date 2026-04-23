import { createBrowserClient } from "@supabase/ssr";

// Types are generated via `supabase gen types typescript` after Supabase project setup.
// Until then, use untyped client to avoid inference issues with placeholder types.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
