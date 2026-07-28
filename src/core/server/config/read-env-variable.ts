import 'server-only';

import { ServerEnvVariables } from '@/core/server/config/server-env-variables';

/**
 * Server-only environment reader.
 *
 * This helper intentionally stays on the server because it reads environment
 * variables dynamically through `process.env[name]`. In Next.js client code,
 * public environment variables must be referenced statically
 * (`process.env.NEXT_PUBLIC_...`) so that Next can inline them into the
 * browser bundle.
 */
function readEnvVariable(name: ServerEnvVariables): string | undefined {
  return process.env[name];
}

/**
 * Returns one server environment variable value or throws when it is missing.
 */
export function requireEnvVariable(name: ServerEnvVariables): string {
  const value = readEnvVariable(name);

  if (!value) {
    throw new Error(`${name} is not configured`);
  }

  return value;
}
