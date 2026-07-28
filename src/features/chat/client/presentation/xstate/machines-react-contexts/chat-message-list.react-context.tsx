'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useActorRef } from '@xstate/react';
import type { ActorRefFrom } from 'xstate';
import { deserializeChatMessageListSlice } from '@/features/chat/client/data/deserializers/chat-message/deserialize-chat-message-list-slice';
import type { ChatMessageListSliceDto } from '@/features/chat/neutral/dto/chat-message/chat-message-list-slice-dto';
import { clientContainer } from '@/shell/client/dependencies/init-dependencies';
import {
  CreateChatMessageListMachine,
  CREATE_CHAT_MESSAGE_LIST_MACHINE,
} from '../machines/chat-message-list/chat-message-list.machine';

type ChatMessageListActorRef = ActorRefFrom<
  ReturnType<CreateChatMessageListMachine>
>;

const ChatMessageListReactContext =
  createContext<ChatMessageListActorRef | null>(null);

/**
 * Creates one chat-message-list actor for the mounted chat view and
 * provides its actor ref through React context.
 */
export function ChatMessageListProvider(props: {
  readonly children: ReactNode;
  readonly chatId: string;
  readonly initialChatMessageListSlice?: ChatMessageListSliceDto | null;
}) {
  const chatMessageListMachine = useMemo(
    () =>
      clientContainer.resolve<CreateChatMessageListMachine>(
        CREATE_CHAT_MESSAGE_LIST_MACHINE,
      )(),
    [],
  );
  const initialChatMessageList =
    props.initialChatMessageListSlice === undefined ||
    props.initialChatMessageListSlice === null
      ? null
      : deserializeChatMessageListSlice(props.initialChatMessageListSlice);
  const chatMessageListActorRef = useActorRef(chatMessageListMachine, {
    input: {
      chatId: props.chatId,
      initialSlice: initialChatMessageList,
    },
  });

  return (
    <ChatMessageListReactContext.Provider value={chatMessageListActorRef}>
      {props.children}
    </ChatMessageListReactContext.Provider>
  );
}

/**
 * Reads the mounted chat-message-list actor ref from React context.
 */
export function useChatMessageListMachine() {
  const context = useContext(ChatMessageListReactContext);

  if (context === null) {
    throw new Error(
      'useChatMessageListMachine must be used within <ChatMessageListProvider>.',
    );
  }

  return context;
}
