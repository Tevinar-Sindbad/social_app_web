import { AppEnv } from '@/core/neutral/config/app-env-enum';
import { PublicEnvVariables } from '@/core/neutral/config/public-env-variables';

/**
 * Reads one public environment variable through static access so it can be
 * used safely in both client and server bundles.
 */
export function readPublicEnvVariable(
  name: PublicEnvVariables,
): string | undefined {
  switch (name) {
    case PublicEnvVariables.NextPublicAppEnv:
      return process.env.NEXT_PUBLIC_APP_ENV;
    case PublicEnvVariables.NextPublicSupabaseUrl:
      return process.env.NEXT_PUBLIC_SUPABASE_URL;
    case PublicEnvVariables.NextPublicSupabasePublishableKey:
      return process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    case PublicEnvVariables.NextPublicSentryDsn:
      return process.env.NEXT_PUBLIC_SENTRY_DSN;
    case PublicEnvVariables.NextPublicSentryRelease:
      return process.env.NEXT_PUBLIC_SENTRY_RELEASE;
    case PublicEnvVariables.NextPublicSentryTracesSampleRate:
      return process.env.NEXT_PUBLIC_SENTRY_TRACES_SAMPLE_RATE;
  }
}

/**
 * Returns one public environment variable value or throws when it is missing.
 */
export function requirePublicEnvVariable(name: PublicEnvVariables): string {
  const value = readPublicEnvVariable(name);

  if (!value) {
    throw new Error(`${name} is not configured`);
  }

  return value;
}

/**
 * Returns the public app environment or throws when it is missing or invalid.
 */
export function requirePublicAppEnv(): AppEnv {
  const value = requirePublicEnvVariable(PublicEnvVariables.NextPublicAppEnv);

  switch (value) {
    case AppEnv.Local:
      return AppEnv.Local;
    case AppEnv.Development:
      return AppEnv.Development;
    case AppEnv.Staging:
      return AppEnv.Staging;
    case AppEnv.Production:
      return AppEnv.Production;
    default:
      throw new Error(
        `${PublicEnvVariables.NextPublicAppEnv} must be one of: ${AppEnv.Local}, ${AppEnv.Development}, ${AppEnv.Staging}, ${AppEnv.Production}.`,
      );
  }
}
