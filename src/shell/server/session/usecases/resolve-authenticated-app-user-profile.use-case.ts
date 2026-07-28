import 'server-only';

import { err, ok, type Result } from 'neverthrow';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { NoParamsUseCase } from '@/core/neutral/use-case-interfaces';
import { ResolveAuthenticatedUserProfileUseCase } from '@/features/profile/server/application/use-cases/resolve-authenticated-user-profile.use-case';

/**
 * Semantic result of resolving the authenticated application user's profile
 * projection.
 */
export type AuthenticatedAppUserProfileResult =
  | Readonly<{
      kind: 'authenticatedAppUserProfile';
      user: Readonly<{
        id: string;
        name: string;
      }>;
    }>
  | Readonly<{
      kind: 'authenticatedAppUserProfileMissing';
    }>;

/**
 * Shell-level use case that resolves the authenticated application user's
 * profile projection without leaking profile feature contracts to consumers.
 */
export class ResolveAuthenticatedAppUserProfileUseCase implements NoParamsUseCase<AuthenticatedAppUserProfileResult> {
  constructor(
    private readonly resolveAuthenticatedUserProfile: ResolveAuthenticatedUserProfileUseCase,
  ) {}

  /**
   * Resolves the authenticated user's application-owned profile state.
   */
  async execute(): Promise<Result<AuthenticatedAppUserProfileResult, Failure>> {
    const result = await this.resolveAuthenticatedUserProfile.execute();

    if (result.isErr()) {
      return err(result.error);
    }

    if (result.value.kind === 'authenticatedUserProfileMissing') {
      return ok({
        kind: 'authenticatedAppUserProfileMissing',
      });
    }

    return ok({
      kind: 'authenticatedAppUserProfile',
      user: {
        id: result.value.profile.id,
        name: result.value.profile.name,
      },
    });
  }
}
