import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import type { Result } from 'neverthrow';
import type { AuthRepository } from '../repositories/auth.repository';

/**
 * Completes one auth callback from already-parsed route query parameters.
 */
export class CompleteAuthCallbackUseCase {
  constructor(private readonly authSessionRepository: AuthRepository) {}

  /**
   * Delegates the auth callback completion to the repository.
   */
  async execute(params: {
    code: string | null;
    errorCode: string | null;
  }): Promise<Result<void, Failure>> {
    return this.authSessionRepository.completeAuthCallback({
      code: params.code,
      errorCode: params.errorCode,
    });
  }
}
