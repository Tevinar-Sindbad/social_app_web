import 'client-only';

import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

/**
 * Runtime context owned by the chat-session controller.
 */
export type ChatSessionContext = Readonly<{
  chatId: string | null;
  chatMembers: Array<ChatUserSummary>;
  errorMessage: string | null;
}>;
