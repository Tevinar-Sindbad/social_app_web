'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ActorRefFrom } from 'xstate';
import { useActorRef } from '@xstate/react';
import { deserializeChatListSlice } from '@/features/chat/client/data/deserializers/chat/deserialize-chat-list-slice';
import { clientContainer } from '@/shell/client/dependencies/init-dependencies';
import { CANDIDATE_SLICE_LIMIT } from '@/features/chat/neutral/domain/chat-slice-limits';
import type { ChatListSliceDto } from '@/features/chat/neutral/dto/chat/chat-list-slice-dto';
import {
  CreateChatCandidateListMachine,
  CREATE_CHAT_CANDIDATE_LIST_MACHINE,
} from '../machines/chat-candidate-list/chat-candidate-list.machine';
import {
  CreateChatListMachine,
  CREATE_CHAT_LIST_MACHINE,
} from '../machines/chat-list/chat-list.machine';
import {
  CreateChatSessionMachine,
  CREATE_CHAT_SESSION_MACHINE,
} from '../machines/chat-session/chat-session.machine';

type ChatCandidatesActorRef = ActorRefFrom<
  ReturnType<CreateChatCandidateListMachine>
>;

type ChatListActorRef = ActorRefFrom<ReturnType<CreateChatListMachine>>;

type ChatSessionActorRef = ActorRefFrom<ReturnType<CreateChatSessionMachine>>;

type ChatMachinesActorRefs = Readonly<{
  chatCandidatesActorRef: ChatCandidatesActorRef;
  chatListActorRef: ChatListActorRef;
  chatSessionActorRef: ChatSessionActorRef;
}>;

const ChatSharedMachinesReactContext =
  createContext<ChatMachinesActorRefs | null>(null);

/**
 * Creates the persistent chat machine actors for the `/chats` route subtree,
 * seeding the chat-list actor from the server-provided first slice, and
 * provides their actor refs through React context so any descendant component
 * or hook can use them.
 */
export function ChatMachinesProvider(props: {
  readonly children: ReactNode;
  readonly initialChatListSlice: ChatListSliceDto;
}) {
  const initialChatList = deserializeChatListSlice(props.initialChatListSlice);

  // ****************
  // Chat candidate list
  // ****************
  const chatCandidateListMachine = useMemo(
    () =>
      clientContainer.resolve<CreateChatCandidateListMachine>(
        CREATE_CHAT_CANDIDATE_LIST_MACHINE,
      )(),
    [],
  );
  const chatCandidateListActorRef = useActorRef(chatCandidateListMachine, {
    input: {
      limit: CANDIDATE_SLICE_LIMIT,
    },
  });

  // ****************
  // Chat list
  // ****************
  const chatListMachine = useMemo(
    () =>
      clientContainer.resolve<CreateChatListMachine>(
        CREATE_CHAT_LIST_MACHINE,
      )(),
    [],
  );
  const chatListActorRef = useActorRef(chatListMachine, {
    input: {
      initialSlice: initialChatList,
    },
  });

  // ****************
  // Chat session
  // ****************
  const chatSessionMachine = useMemo(
    () =>
      clientContainer.resolve<CreateChatSessionMachine>(
        CREATE_CHAT_SESSION_MACHINE,
      )(),
    [],
  );
  const chatSessionActorRef = useActorRef(chatSessionMachine);

  // ****************
  // Compose the actor refs into a single object to provide through context
  // ****************
  const chatMachineActorRefs: ChatMachinesActorRefs = {
    chatCandidatesActorRef: chatCandidateListActorRef,
    chatListActorRef,
    chatSessionActorRef,
  };

  return (
    <ChatSharedMachinesReactContext.Provider value={chatMachineActorRefs}>
      {props.children}
    </ChatSharedMachinesReactContext.Provider>
  );
}

/**
 * Reads the chat machine actor refs from the nearest chat provider.
 */
export function useChatMachines() {
  const context = useContext(ChatSharedMachinesReactContext);

  if (context === null) {
    throw new Error(
      'useChatMachines must be used within <ChatMachinesProvider>.',
    );
  }

  return context;
}
