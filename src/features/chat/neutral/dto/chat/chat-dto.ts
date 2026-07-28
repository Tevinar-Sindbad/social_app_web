import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';

/**
 * Serializable chat payload.
 */
export type ChatDto = {
  readonly id: string;
  readonly members: Array<ChatUserSummaryDto>;
  readonly lastMessage: ChatLastMessageDto | null;
};

/**
 * Serializable latest-chat-message preview payload.
 */
export type ChatLastMessageDto = {
  readonly id: string;
  readonly author: ChatUserSummaryDto | null;
  readonly content: string;
  readonly createdAt: string;
};
