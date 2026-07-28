import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { UseCase } from '@/core/neutral/use-case-interfaces';
import { err, type Result } from 'neverthrow';
import type { AuthRepository } from '@/features/auth/client/domain/repositories/auth-repository';
import { validateAuthEmailAndPassword } from '@/features/auth/client/domain/use-cases/validation/auth-input-validation';

/**
 * Parameters required to sign in with email and password.
 */
export interface SignInWithEmailPasswordParams {
  readonly email: string;
  readonly password: string;
}

/**
 * Validates and signs in one client-side email/password user.
 */
export class SignInWithEmailPasswordUseCase implements UseCase<
  void,
  SignInWithEmailPasswordParams
> {
  constructor(private readonly authRepository: AuthRepository) {}

  /**
   * Validates the auth input before delegating to the auth repository.
   */
  async execute(
    params: SignInWithEmailPasswordParams,
  ): Promise<Result<void, Failure>> {
    const email = params.email.trim();
    const password = params.password;

    const validationFailure = validateAuthEmailAndPassword({
      email,
      password,
    });
    if (validationFailure !== null) {
      return err(validationFailure);
    }

    return this.authRepository.signInWithEmailPassword({
      email,
      password,
    });
  }
}
