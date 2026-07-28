import 'server-only';

import { createServerClient } from '@supabase/ssr';
import { type NextRequest, NextResponse } from 'next/server';
import { PublicEnvVariables } from '@/core/neutral/config/public-env-variables';
import { requirePublicEnvVariable } from '@/core/neutral/config/require-public-env-variable';

// Can't be instantiate through global DI because it is a request-bound helper

/**
 * Refreshes the Supabase auth session for one incoming request and persists
 * any rotated cookies into the outgoing response. Ment to be called by Proxy
 *
 * Returns the final Proxy response.
 * - If no cookies were rotated, this is the initial pass-through response.
 * - If cookies were rotated, this is the rebuilt response that both:
 *      1. carries the updated request override for the rest of Next's pipeline.
 *         After the Proxy returns, Next.js continues the current request
 *         pipeline with this updated request state, so the rest of the server
 *         can read the refreshed cookies during the same request.
 *      2. sends the refreshed cookies back to the browser
 */
export async function refreshRequestSupabaseSession(
  request: NextRequest,
): Promise<NextResponse> {
  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    requirePublicEnvVariable(PublicEnvVariables.NextPublicSupabaseUrl),
    requirePublicEnvVariable(
      PublicEnvVariables.NextPublicSupabasePublishableKey,
    ),
    {
      cookies: {
        // Tells Supabase where to read the current auth cookies from the incoming request.
        getAll() {
          return request.cookies.getAll();
        },
        // Tells Supabase where to write updated cookies back.
        setAll(cookiesToSet) {
          // Updates the current request cookie state so that the rest of Next's
          // request-scoped pipeline continues with the refreshed cookies.
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }

          // Rebuilds the pass-through response so Next continues the current request
          // pipeline with the updated request state.
          response = NextResponse.next({
            request,
          });

          // updates the cookies in the response so that the browser can store their new values
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  // `getClaims()` is the SSR auth check recommended by Supabase here: it
  // verifies the JWT and refreshes the session first when the access token is
  // about to expire, allowing any rotated cookies to be persisted through
  // `setAll()`.
  await supabase.auth.getClaims();

  return response;
}
