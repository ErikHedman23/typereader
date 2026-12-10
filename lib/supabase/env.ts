/**
 * Read the Supabase URL and key from the environment.
 *
 * Supabase renamed the "anon key" to "publishable key". Both names work here,
 * so an old `.env.local` and a new one both start the app.
 */
export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing Supabase settings. Add NEXT_PUBLIC_SUPABASE_URL and " +
        "NEXT_PUBLIC_SUPABASE_ANON_KEY (or " +
        "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) to .env.local.",
    );
  }

  return { url, key };
}
