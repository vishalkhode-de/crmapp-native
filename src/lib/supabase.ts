import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Credentials come only from environment variables — never hardcode a URL or
// key here. `EXPO_PUBLIC_*` vars are inlined at build time by Expo, which is
// the correct (and only) way to ship a public anon key to a mobile client;
// the anon key is safe to ship as long as Supabase Row Level Security is
// configured on every table before this is switched on (see repository.ts).
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

let client: SupabaseClient | null = null;

/** Lazily creates the Supabase client. Throws with a clear message if env vars are missing, instead of silently running with undefined credentials. */
export function getSupabaseClient(): SupabaseClient {
  if (client) return client;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      'Supabase is not configured. Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY ' +
        '(see .env.example) before setting EXPO_PUBLIC_DATA_SOURCE=supabase.'
    );
  }

  client = createClient(supabaseUrl, supabaseAnonKey);
  return client;
}
