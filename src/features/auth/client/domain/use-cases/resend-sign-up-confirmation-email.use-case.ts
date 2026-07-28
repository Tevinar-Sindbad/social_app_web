import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { UseCase } from '@/core/neutral/use-case-interfaces';
import { err, type Result } from 'neverthrow';
import type { AuthRepository } from '@/features/auth/client/domain/repositories/auth-repository';
import { validateAuthEmail } from '@/features/auth/client/domain/use-cases/validation/auth-input-validation';

/**
 * Parameters required to resend one sign-up confirmation email.
 */
export interface ResendSignUpConfirmationEmailParams {
  readonly email: string;
}

/**
 * Validates and resends the sign-up confirmation email.
 */
export class ResendSignUpConfirmationEmailUseCase implements UseCase<
  void,
  ResendSignUpConfirmationEmailParams
> {
  constructor(private readonly authRepository: AuthRepository) {}

  /**
   * Validates the email before delegating to the auth repository.
   */
  async execute(
    params: ResendSignUpConfirmationEmailParams,
  ): Promise<Result<void, Failure>> {
    const email = params.email.trim();

    const validationFailure = validateAuthEmail(email);
    if (validationFailure !== null) {
      return err(validationFailure);
    }

    return this.authRepository.resendSignUpConfirmationEmail({
      email,
    });
  }
}
