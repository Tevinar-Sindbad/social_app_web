import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';

/**
 * Converts one chat user summary into a JSON-serializable DTO.
 */
export function serializeChatUserSummary(
  userSummary: ChatUserSummary,
): ChatUserSummaryDto {
  return {
    id: userSummary.id,
    name: userSummary.name,
  };
}
