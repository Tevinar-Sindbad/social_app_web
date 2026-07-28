import 'server-only';

import { RemoteServerException } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions';
import { mapRemoteDataSourceExceptionToFailure } from '@/core/server/errors/failures/remote-data-source-exception-to-failure-mapper';
import {
  NotFoundFailure,
  type Failure,
  ValidationFailure,
} from '@/core/neutral/errors/failures/generic-failures';
import { PostFailureMessages } from '@/features/post/neutral/domain/failures/failure-messages';

/**
 * Maps post-specific backend failures first, then delegates generic cases to
 * the shared core mapper.
 */
export function mapPostExceptionToFailure(error: unknown): Failure {
  if (!(error instanceof RemoteServerException)) {
    return mapRemoteDataSourceExceptionToFailure(error);
  }

  switch (error.code) {
    case 'invalid_post_cursor':
      return new ValidationFailure(PostFailureMessages.invalidCursor);

    case 'invalid_post_title':
      return new ValidationFailure(PostFailureMessages.titleRequired);

    case 'invalid_post_content':
      return new ValidationFailure(PostFailureMessages.contentRequired);

    case 'invalid_post_image':
      return new ValidationFailure(PostFailureMessages.invalidImageFormat);

    case 'invalid_post_topic':
      return new ValidationFailure(PostFailureMessages.topicSelectionRequired);

    case 'post_not_found':
      return new NotFoundFailure(PostFailureMessages.notFound);

    default:
      return mapRemoteDataSourceExceptionToFailure(error);
  }
}
