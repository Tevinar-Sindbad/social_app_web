import 'server-only';

import { NoParamsUseCase } from '@/core/neutral/use-case-interfaces';
import type { AuthenticatedUserSessionResult } from '@/features/auth/neutral/results/authenticated-user-session-result';
import type { AuthRepository } from '@/features/auth/server/application/repositories/auth.repository';

/**
 * Resolves the authenticated user session attached to the current server
 * request.
 */
export class ResolveAuthenticatedUserSessionUseCase implements NoParamsUseCase<AuthenticatedUserSessionResult> {
  constructor(private readonly authSessionRepository: AuthRepository) {}

  /**
   * Resolves the current authenticated user session, if any.
   */
  execute() {
    return this.authSessionRepository.resolveAuthenticatedUserSession();
  }
}
