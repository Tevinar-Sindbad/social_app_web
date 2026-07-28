import 'client-only';

/**
 * Public events handled by the mounted chat-message-list machine.
 */
export type ChatMessageListLoadNextSliceRequested = Readonly<{
  type: 'chatMessageList.loadNextSlice';
}>;

export type ChatMessageListSendMessageRequested = Readonly<{
  type: 'chatMessageList.sendMessage';
  content: string;
}>;

export type ChatMessageListReceivedEvent =
  ChatMessageListLoadNextSliceRequested | ChatMessageListSendMessageRequested;
