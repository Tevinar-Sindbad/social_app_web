import 'client-only';

import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';

export type ChatMessageListChatMessageSent = Readonly<{
  type: 'chatMessageList.chatMessageSent';
  result: ChatWriteResult;
}>;

export type ChatMessageListEmittedEvent = ChatMessageListChatMessageSent;
