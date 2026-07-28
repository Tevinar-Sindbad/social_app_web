import 'client-only';

import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';

/**
 * Runtime context owned by one mounted chat-message-list machine.
 */
export type ChatMessageListContext = Readonly<{
  chatId: string;
  messages: Array<ChatMessage>;
  nextCursor: string | null;
  errorMessage: string | null;
  hasLoadedInitialSlice: boolean;
}>;
