import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';

/**
 * Cursor-based chat-message slice.
 */
export class ChatMessageListSlice {
  constructor(params: {
    chatMessages: Array<ChatMessage>;
    nextCursor: string | null;
  }) {
    this.chatMessages = params.chatMessages;
    this.nextCursor = params.nextCursor;
  }

  readonly chatMessages: Array<ChatMessage>;
  readonly nextCursor: string | null;
}
