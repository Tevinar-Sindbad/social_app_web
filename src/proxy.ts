import type { NextRequest } from 'next/server';
import { refreshRequestSupabaseSession } from '@/features/auth/server/data/session/refresh-request-supabase-session';

/**
 * Refreshes the request-bound Supabase session before protected app routes
 * continue through the Next pipeline.
 */
export async function proxy(request: NextRequest) {
  // Request-bound writable server context used to refresh auth cookies
  // before server-rendered pages and layouts run.

  return refreshRequestSupabaseSession(request);
}

export const config = {
  matcher: [
    // Run the Supabase session-refresh Proxy for regular app routes while
    // excluding Next.js internals and common static asset paths.
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
