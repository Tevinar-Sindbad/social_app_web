import 'server-only';

import { CommonFailureMessages } from '@/core/neutral/errors/failures/failure-messages';
import {
  NotFoundFailure,
  type Failure,
  ValidationFailure,
} from '@/core/neutral/errors/failures/generic-failures';
import { RemoteServerException } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions';
import { mapRemoteDataSourceExceptionToFailure } from '@/core/server/errors/failures/remote-data-source-exception-to-failure-mapper';
import { ChatFailureMessages } from '@/features/chat/neutral/domain/failures/failure-messages';

/**
 * Maps chat-specific backend failures first, then delegates generic cases to
 * the shared core mapper.
 */
export function mapChatExceptionToFailure(error: unknown): Failure {
  if (!(error instanceof RemoteServerException)) {
    return mapRemoteDataSourceExceptionToFailure(error);
  }

  switch (error.code) {
    case 'invalid_chat_member_id':
    case 'invalid_chat_members':
      return new ValidationFailure(ChatFailureMessages.invalidMembers);

    case 'invalid_chat_message_content':
      return new ValidationFailure(ChatFailureMessages.invalidMessageContent);

    case 'invalid_chat_candidate_cursor':
    case 'invalid_chat_list_cursor':
    case 'invalid_chat_message_cursor':
      return new ValidationFailure(CommonFailureMessages.invalidCursor);

    case 'chat_member_not_found':
    case 'chat_not_found':
      return new NotFoundFailure();

    default:
      return mapRemoteDataSourceExceptionToFailure(error);
  }
}
