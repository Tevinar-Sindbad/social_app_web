import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';

/**
 * Result payload returned after one successful chat write.
 */
export class ChatWriteResult {
  constructor(params: { chat: Chat; chatMessage: ChatMessage }) {
    this.chat = params.chat;
    this.chatMessage = params.chatMessage;
  }

  readonly chat: Chat;
  readonly chatMessage: ChatMessage;
}
