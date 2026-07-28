import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';
import { ChatUserSummary } from '../../domain/entities/chat-user-summary';

/**
 * Converts one chat user summary into a JSON-serializable DTO.
 *
 */
export function serializeChatUserSummary(
  profile: ChatUserSummary,
): ChatUserSummaryDto {
  return {
    id: profile.id,
    name: profile.name,
  };
}
