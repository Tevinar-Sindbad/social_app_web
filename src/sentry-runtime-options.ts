import { AppEnv } from '@/core/neutral/config/app-env-enum';
import { PublicEnvVariables } from '@/core/neutral/config/public-env-variables';
import {
  requirePublicAppEnv,
  readPublicEnvVariable,
} from '@/core/neutral/config/require-public-env-variable';

type SentryRuntimeSettings = {
  dsn: string;
  environment: AppEnv;
  release?: string;
  tracesSampleRateRaw?: string;
};

/**
 * Reads the shared Sentry settings from public runtime environment variables.
 */
export function readRuntimeSentrySettings(): SentryRuntimeSettings {
  const release = readPublicEnvVariable(
    PublicEnvVariables.NextPublicSentryRelease,
  );
  const tracesSampleRateRaw = readPublicEnvVariable(
    PublicEnvVariables.NextPublicSentryTracesSampleRate,
  );

  return {
    dsn: readPublicEnvVariable(PublicEnvVariables.NextPublicSentryDsn) ?? '',
    environment: requirePublicAppEnv(),
    ...(release === undefined ? {} : { release }),
    ...(tracesSampleRateRaw === undefined ? {} : { tracesSampleRateRaw }),
  };
}

/**
 * Returns whether Sentry should be initialized for one runtime.
 */
export function shouldInitializeRuntimeSentry(
  settings: SentryRuntimeSettings,
): boolean {
  return settings.dsn.length > 0;
}

/**
 * Creates the shared Sentry init options for one runtime.
 */
export function createRuntimeSentryInitOptions(
  settings: SentryRuntimeSettings,
) {
  return {
    dsn: settings.dsn,
    environment: settings.environment,
    ...(settings.release === undefined ? {} : { release: settings.release }),
    tracesSampleRate: readTracesSampleRate(settings.tracesSampleRateRaw),
  };
}

/**
 * Reads the Sentry trace sample rate from one raw environment value in a safe
 * way.
 */
function readTracesSampleRate(rawValue: string | undefined): number {
  const parsedValue = Number(rawValue);

  if (Number.isFinite(parsedValue) && parsedValue >= 0 && parsedValue <= 1) {
    return parsedValue;
  }

  return 0;
}
