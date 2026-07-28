import 'server-only';

import { createServerClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { PublicEnvVariables } from '@/core/neutral/config/public-env-variables';
import { requirePublicEnvVariable } from '@/core/neutral/config/require-public-env-variable';

// Can't be instantiate through global DI because it is a request-bound helper

/**
 * Creates one request-bound Supabase server client backed by the current Next
 * request cookie store.
 */
export async function createRequestSupabaseServerClient(): Promise<SupabaseClient> {
  // Get Next.js server-side cookie interface that allows to read and right cookies in current
  // request header
  const cookieStore = await cookies();

  return createServerClient(
    requirePublicEnvVariable(PublicEnvVariables.NextPublicSupabaseUrl),
    requirePublicEnvVariable(
      PublicEnvVariables.NextPublicSupabasePublishableKey,
    ),
    {
      cookies: {
        // Tells Supabase where to read the current auth cookies from the
        // request-bound Next cookie store.
        getAll() {
          return cookieStore.getAll();
        },
        // Tells Supabase where to write updated auth cookies back to the same
        // request-bound Next cookie store.
        setAll(cookiesToSet) {
          try {
            // This part will only work if it belongs to a writable server context.
            // If it is in a readonly server context, it will throw.
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Ignore the exception thrown because ./proxy.ts, which is called before
            // hand, already handles the cookieStore.set work
          }
        },
      },
    },
  );
}
