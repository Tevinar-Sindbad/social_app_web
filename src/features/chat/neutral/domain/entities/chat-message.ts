import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

/**
 * Domain entity representing one public chat message.
 */
export class ChatMessage {
  constructor(params: {
    id: string;
    chatId: string;
    author: ChatUserSummary | null;
    content: string;
    createdAt: Date;
    updatedAt: Date;
  }) {
    this.id = params.id;
    this.chatId = params.chatId;
    this.author = params.author;
    this.content = params.content;
    this.createdAt = params.createdAt;
    this.updatedAt = params.updatedAt;
  }

  readonly id: string;
  readonly chatId: string;
  readonly author: ChatUserSummary | null;
  readonly content: string;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}
