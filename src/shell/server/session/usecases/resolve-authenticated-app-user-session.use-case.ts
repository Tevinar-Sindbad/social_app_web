import 'server-only';

import { err, ok, type Result } from 'neverthrow';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { NoParamsUseCase } from '@/core/neutral/use-case-interfaces';
import { ResolveAuthenticatedUserSessionUseCase } from '@/features/auth/server/application/use-cases/resolve-authenticated-user-session.use-case';

/**
 * Semantic result of resolving whether the current request owns an
 * authenticated application session.
 */
export type AuthenticatedAppUserSessionResult =
  | Readonly<{
      kind: 'authenticatedAppUserSession';
    }>
  | Readonly<{
      kind: 'unauthenticatedAppUserSession';
    }>;

/**
 * Shell-level use case that resolves whether the current request owns an
 * authenticated application session without leaking auth feature contracts to
 * consumers.
 */
export class ResolveAuthenticatedAppUserSessionUseCase implements NoParamsUseCase<AuthenticatedAppUserSessionResult> {
  constructor(
    private readonly resolveAuthenticatedUserSession: ResolveAuthenticatedUserSessionUseCase,
  ) {}

  /**
   * Resolves whether the current request has an authenticated app session.
   */
  async execute(): Promise<Result<AuthenticatedAppUserSessionResult, Failure>> {
    const result = await this.resolveAuthenticatedUserSession.execute();

    if (result.isErr()) {
      return err(result.error);
    }

    if (result.value.kind === 'unauthenticatedUserSession') {
      return ok({
        kind: 'unauthenticatedAppUserSession',
      });
    }

    return ok({
      kind: 'authenticatedAppUserSession',
    });
  }
}
