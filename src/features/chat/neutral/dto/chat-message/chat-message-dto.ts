import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';

/**
 * Serializable chat message payload.
 */
export type ChatMessageDto = {
  readonly id: string;
  readonly chatId: string;
  readonly author: ChatUserSummaryDto | null;
  readonly content: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};
