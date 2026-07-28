import 'client-only';

import type { Chat } from '@/features/chat/neutral/domain/entities/chat';

/**
 * Runtime context owned by the chat-list controller.
 */
export type ChatListContext = Readonly<{
  chats: Array<Chat>;
  nextCursor: string | null;
  errorMessage: string | null;
}>;
