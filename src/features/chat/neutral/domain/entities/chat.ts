import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

/**
 * Domain entity representing one public chat.
 */
export class Chat {
  constructor(params: {
    id: string;
    members: Array<ChatUserSummary>;
    lastMessage: ChatLastMessage | null;
  }) {
    this.id = params.id;
    this.members = params.members;
    this.lastMessage = params.lastMessage;
  }

  readonly id: string;
  readonly members: Array<ChatUserSummary>;
  readonly lastMessage: ChatLastMessage | null;
}

/**
 * Domain entity representing the latest visible message preview for one chat.
 */
export class ChatLastMessage {
  constructor(params: {
    id: string;
    author: ChatUserSummary | null;
    content: string;
    createdAt: Date;
  }) {
    this.id = params.id;
    this.author = params.author;
    this.content = params.content;
    this.createdAt = params.createdAt;
  }
  readonly id: string;
  readonly author: ChatUserSummary | null;
  readonly content: string;
  readonly createdAt: Date;
}
