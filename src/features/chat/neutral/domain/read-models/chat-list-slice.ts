import type { Chat } from '@/features/chat/neutral/domain/entities/chat';

/**
 * Cursor-based chat list slice.
 */
export class ChatListSlice {
  constructor(params: { chats: Array<Chat>; nextCursor: string | null }) {
    this.chats = params.chats;
    this.nextCursor = params.nextCursor;
  }

  readonly chats: Array<Chat>;
  readonly nextCursor: string | null;
}
