'use client';

import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { PublicEnvVariables } from '@/core/neutral/config/public-env-variables';
import { requirePublicEnvVariable } from '@/core/neutral/config/require-public-env-variable';

/**
 * Narrows the Supabase client to the `auth` API only, which is the only part
 * this feature currently depends on.
 */
export type AuthSupabaseClient = Pick<SupabaseClient, 'auth'>;

/**
 * Dependency-injection token for the shared browser Supabase client.
 */
export const BROWSER_SUPABASE_CLIENT = Symbol('BROWSER_SUPABASE_CLIENT');

/**
 * Creates one browser Supabase client for registration in the client DI
 * container.
 */
export function createSupabaseBrowserClient(): AuthSupabaseClient {
  return createBrowserClient(
    requirePublicEnvVariable(PublicEnvVariables.NextPublicSupabaseUrl),
    requirePublicEnvVariable(
      PublicEnvVariables.NextPublicSupabasePublishableKey,
    ),
  );
}
