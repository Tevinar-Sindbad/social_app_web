import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { UseCase } from '@/core/neutral/use-case-interfaces';
import { err, type Result } from 'neverthrow';
import type { AuthRepository } from '@/features/auth/client/domain/repositories/auth-repository';
import { validateAuthEmailAndPassword } from '@/features/auth/client/domain/use-cases/validation/auth-input-validation';

/**
 * Parameters required to sign up with email and password.
 */
export interface SignUpWithEmailPasswordParams {
  readonly email: string;
  readonly password: string;
}

/**
 * Validates and signs up one client-side email/password user.
 */
export class SignUpWithEmailPasswordUseCase implements UseCase<
  boolean,
  SignUpWithEmailPasswordParams
> {
  constructor(private readonly authRepository: AuthRepository) {}

  /**
   * Validates the auth input before delegating to the auth repository.
   */
  async execute(
    params: SignUpWithEmailPasswordParams,
  ): Promise<Result<boolean, Failure>> {
    const email = params.email.trim();
    const password = params.password;

    const validationFailure = validateAuthEmailAndPassword({
      email,
      password,
    });
    if (validationFailure !== null) {
      return err(validationFailure);
    }

    return this.authRepository.signUpWithEmailPassword({
      email,
      password,
    });
  }
}
