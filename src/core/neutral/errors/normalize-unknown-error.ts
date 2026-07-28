/**
 * Normalizes one unknown thrown value into an `Error` when possible.
 *
 * Returns `undefined` when no error payload was provided.
 */
export function normalizeUnknownError(
  error: unknown,
  fallbackMessage: string,
): Error | undefined {
  if (error instanceof Error) {
    return error;
  }

  if (typeof error === 'string') {
    return new Error(error);
  }

  if (error !== undefined) {
    return new Error(fallbackMessage, { cause: error });
  }

  return undefined;
}
