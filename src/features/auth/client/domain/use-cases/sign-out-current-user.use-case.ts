import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { NoParamsUseCase } from '@/core/neutral/use-case-interfaces';
import type { Result } from 'neverthrow';
import type { AuthRepository } from '@/features/auth/client/domain/repositories/auth-repository';

/**
 * Signs out the current client-side authenticated user.
 */
export class SignOutCurrentUserUseCase implements NoParamsUseCase<void> {
  constructor(private readonly authRepository: AuthRepository) {}

  /**
   * Delegates sign-out to the auth repository.
   */
  async execute(): Promise<Result<void, Failure>> {
    return this.authRepository.signOut();
  }
}
