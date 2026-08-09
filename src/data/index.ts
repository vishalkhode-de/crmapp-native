import type { Repository } from '@/data/repository';
import { LocalRepository } from '@/data/localRepository';

// Switch to Supabase later by setting EXPO_PUBLIC_DATA_SOURCE=supabase (once
// EXPO_PUBLIC_SUPABASE_URL/EXPO_PUBLIC_SUPABASE_ANON_KEY are set and
// supabaseRepository.ts's methods are implemented) — a config change, not a
// screen rewrite, since every screen only ever talks to `useStore()`.
const dataSource = process.env.EXPO_PUBLIC_DATA_SOURCE ?? 'local';

function createRepository(): Repository {
  if (dataSource === 'supabase') {
    // Deferred require: avoids constructing the Supabase client (and its
    // env-var check) at all unless this data source is actually selected.
    const { SupabaseRepository } = require('@/data/supabaseRepository');
    return new SupabaseRepository();
  }
  return new LocalRepository();
}

export const repository: Repository = createRepository();
export type { Repository };
