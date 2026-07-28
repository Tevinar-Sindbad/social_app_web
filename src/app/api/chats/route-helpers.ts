import { CommonFailureMessages } from '@/core/neutral/errors/failures/failure-messages';

/**
 * Reads one positive integer query parameter or returns null when invalid.
 */
export function readPositiveIntegerQueryParam(
  request: Request,
  key: string,
): number | null {
  const rawValue = new URL(request.url).searchParams.get(key);

  if (rawValue === null) {
    return null;
  }

  const value = Number(rawValue);

  return Number.isInteger(value) && value > 0 ? value : null;
}

/**
 * Reads one optional non-empty string query parameter.
 */
export function readOptionalStringQueryParam(
  request: Request,
  key: string,
): string | undefined {
  const value = new URL(request.url).searchParams.get(key);

  return value === null || value.length === 0 ? undefined : value;
}

/**
 * Reads one comma-separated member-id list query parameter.
 */
export function readMemberIdsQueryParam(request: Request): Array<string> {
  const rawValue = new URL(request.url).searchParams.get('members');

  if (rawValue === null || rawValue.length === 0) {
    return [];
  }

  return rawValue
    .split(',')
    .map((value) => value.trim())
    .filter((value) => value.length > 0);
}

/**
 * Returns the shared invalid-request JSON payload.
 */
export function invalidRequestBody() {
  return {
    message: CommonFailureMessages.invalidRequest,
  };
}
