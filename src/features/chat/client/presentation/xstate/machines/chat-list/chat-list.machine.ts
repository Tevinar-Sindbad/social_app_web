import 'client-only';

import type { Result } from 'neverthrow';
import { assign, fromCallback, fromPromise, setup } from 'xstate';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { ChatListChange } from '@/features/chat/client/domain/events/chat-list-change';
import type { SubscribeToChatListUseCase } from '@/features/chat/client/domain/use-cases/chat/subscribe-to-chat-list.use-case';
import type { GetChatListSliceUseCase } from '@/features/chat/client/domain/use-cases/chat/get-chat-list-slice.use-case';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import { CHAT_SLICE_LIMIT } from '@/features/chat/neutral/domain/chat-slice-limits';
import type { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import type { ChatListContext } from './chat-list.context';
import type { ChatListReceivedEvent } from './chat-list.received-events';

// DI token
export const CREATE_CHAT_LIST_MACHINE = Symbol('CREATE_CHAT_LIST_MACHINE');
// DI type
export type CreateChatListMachine = () => ReturnType<
  typeof createChatListMachine
>;

type ChatListInternalChangeReceived = Readonly<{
  type: 'chatList.internal.changeReceived';
  change: ChatListChange;
}>;

type ChatListInternalStreamErrored = Readonly<{
  type: 'chatList.internal.streamErrored';
  message: string;
}>;

type ChatListMachineEvent =
  | ChatListReceivedEvent
  | ChatListInternalChangeReceived
  | ChatListInternalStreamErrored;

type ChatListMachineInput = Readonly<{
  initialSlice: ChatListSlice;
}>;

/**
 * Creates the chat-list machine responsible for paginated loading and realtime
 * chat-list updates.
 */
export function createChatListMachine(params: {
  getChatListSliceUseCase: GetChatListSliceUseCase;
  subscribeToChatListUseCase: SubscribeToChatListUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as ChatListContext,
      events: {} as ChatListMachineEvent,
      input: {} as ChatListMachineInput,
    },
    actors: {
      loadSlice: fromPromise<
        Result<ChatListSlice, Failure>,
        { cursor: string }
      >(({ input }) =>
        params.getChatListSliceUseCase.execute({
          limit: CHAT_SLICE_LIMIT,
          cursor: input.cursor,
        }),
      ),
      subscribeToChatList: fromCallback<ChatListMachineEvent>(
        ({ sendBack }) => {
          const controller = new AbortController();

          void (async () => {
            try {
              for await (const result of params.subscribeToChatListUseCase.execute(
                {
                  signal: controller.signal,
                },
              )) {
                if (result.isErr()) {
                  sendBack({
                    type: 'chatList.internal.streamErrored',
                    message: result.error.message,
                  });
                  return;
                }

                sendBack({
                  type: 'chatList.internal.changeReceived',
                  change: result.value,
                });
              }
            } catch (error) {
              params.clientAppLogger.error(
                'Unexpected chat list machine error during subscribeToChatList.',
                error,
              );

              sendBack({
                type: 'chatList.internal.streamErrored',
                message: 'An unknown error happened. Please reload the page.',
              });
            }
          })();

          return () => {
            controller.abort();
          };
        },
      ),
    },
  }).createMachine({
    id: 'chatList',
    initial: 'ready',
    invoke: {
      src: 'subscribeToChatList',
    },
    context: ({ input }) => ({
      chats: input.initialSlice.chats,
      nextCursor: input.initialSlice.nextCursor,
      errorMessage: null,
    }),
    on: {
      'chatList.upsertChat': {
        actions: assign(({ context, event }) => ({
          chats: upsertChatAtTop({
            existingChats: context.chats,
            nextChat: event.chat,
          }),
        })),
      },
      'chatList.internal.changeReceived': {
        actions: assign(({ context, event }) => ({
          chats: applyChatListChange({
            existingChats: context.chats,
            change: event.change,
          }),
        })),
      },
      'chatList.internal.streamErrored': {
        actions: assign(({ event }) => ({
          errorMessage: event.message,
        })),
      },
    },
    states: {
      ready: {
        on: {
          'chatList.loadNextSlice': {
            guard: ({ context }) => context.nextCursor !== null,
            target: 'loading',
          },
        },
      },
      loading: {
        entry: assign({
          errorMessage: null,
        }),
        invoke: {
          src: 'loadSlice',
          input: ({ context }) => ({
            cursor: context.nextCursor as string,
          }),
          onDone: {
            target: 'ready',
            actions: assign(({ context, event }) =>
              event.output.isErr()
                ? {
                    errorMessage: event.output.error.message,
                  }
                : {
                    chats: mergeChatLists({
                      head: context.chats,
                      tail: event.output.value.chats,
                    }),
                    nextCursor: event.output.value.nextCursor,
                  },
            ),
          },
          onError: {
            target: 'ready',
            actions: ({ event }) => {
              params.clientAppLogger.error(
                'Unexpected chat list machine error during loadSlice.',
                event.error,
              );
            },
          },
        },
      },
    },
  });
}

function mergeChatLists(params: {
  head: Array<Chat>;
  tail: Array<Chat>;
}): Array<Chat> {
  const headIds = new Set(params.head.map((chat) => chat.id));

  return [
    ...params.head,
    ...params.tail.filter((chat) => !headIds.has(chat.id)),
  ];
}

function upsertChatAtTop(params: {
  existingChats: Array<Chat>;
  nextChat: Chat;
}): Array<Chat> {
  return [
    params.nextChat,
    ...params.existingChats.filter((chat) => chat.id !== params.nextChat.id),
  ];
}

function applyChatListChange(params: {
  existingChats: Array<Chat>;
  change: ChatListChange;
}): Array<Chat> {
  switch (params.change.kind) {
    case 'chatInserted':
    case 'chatUpdated':
      return upsertChatAtTop({
        existingChats: params.existingChats,
        nextChat: params.change.chat,
      });
  }
}
