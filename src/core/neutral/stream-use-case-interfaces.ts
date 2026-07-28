import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { Result } from 'neverthrow';

/**
 * Shared contract for a long-lived use case that emits a stream of results and
 * requires no input parameters.
 */
export interface NoParamsStreamUseCase<Success> {
  /**
   * Opens the stream.
   */
  execute(): AsyncIterable<Result<Success, Failure>>;
}

/**
 * Shared contract for a long-lived use case that emits a stream of results and
 * requires input parameters.
 */
export interface StreamUseCase<Success, Params> {
  /**
   * Opens the stream with the provided input parameters.
   */
  execute(params: Params): AsyncIterable<Result<Success, Failure>>;
}
