import { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';

/**
 * Converts one chat user summary DTO into the domain entity.
 */
export function deserializeChatUserSummary(
  userSummary: ChatUserSummaryDto,
): ChatUserSummary {
  return new ChatUserSummary({
    id: userSummary.id,
    name: userSummary.name,
  });
}
