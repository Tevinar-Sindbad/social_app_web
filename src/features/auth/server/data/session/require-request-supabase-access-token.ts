import 'server-only';

import { RemoteUnauthorizedException } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions';
import { createRequestSupabaseServerClient } from '@/features/auth/server/data/session/create-request-supabase-server-client';

async function getRequestSupabaseAccessToken(): Promise<string | null> {
  const supabase = await createRequestSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return session?.access_token ?? null;
}

/**
 * Reads the current request-scoped Supabase access token and throws when the
 * current request has no authenticated session.
 */
export async function requireRequestSupabaseAccessToken(): Promise<string> {
  const accessToken = await getRequestSupabaseAccessToken();

  if (accessToken === null) {
    throw new RemoteUnauthorizedException({
      message: 'Missing auth session',
    });
  }

  return accessToken;
}
