import 'client-only';

import type { Result } from 'neverthrow';
import { assign, emit, fromCallback, fromPromise, setup } from 'xstate';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { ChatMessageListChange } from '@/features/chat/client/domain/events/chat-message-list-change';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { CreateChatMessageUseCase } from '@/features/chat/client/domain/use-cases/chat-message/create-chat-message.use-case';
import type { GetChatMessageListSliceUseCase } from '@/features/chat/client/domain/use-cases/chat-message/get-chat-message-list-slice.use-case';
import type { SubscribeToChatMessageListUseCase } from '@/features/chat/client/domain/use-cases/chat-message/subscribe-to-chat-message-list.use-case';
import { MESSAGE_SLICE_LIMIT } from '@/features/chat/neutral/domain/chat-slice-limits';
import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';
import type { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';
import type { ChatMessageListContext } from './chat-message-list.context';
import type { ChatMessageListEmittedEvent } from './chat-message-list.emitted-events';
import type {
  ChatMessageListReceivedEvent,
  ChatMessageListSendMessageRequested,
} from './chat-message-list.received-events';

// DI token
export const CREATE_CHAT_MESSAGE_LIST_MACHINE = Symbol(
  'CREATE_CHAT_MESSAGE_LIST_MACHINE',
);
// DI type
export type CreateChatMessageListMachine = () => ReturnType<
  typeof createChatMessageListMachine
>;

type ChatMessageListInternalChangeReceived = Readonly<{
  type: 'chatMessageList.internal.changeReceived';
  change: ChatMessageListChange;
}>;

type ChatMessageListInternalStreamErrored = Readonly<{
  type: 'chatMessageList.internal.streamErrored';
  message: string;
}>;

type ChatMessageListMachineEvent =
  | ChatMessageListReceivedEvent
  | ChatMessageListInternalChangeReceived
  | ChatMessageListInternalStreamErrored;

type ChatMessageListMachineInput = Readonly<{
  chatId: string;
  initialSlice: ChatMessageListSlice | null;
}>;

/**
 * Creates one mounted chat-message-list machine responsible for
 * paginated loading, realtime updates, and message sending for one chat.
 */
export function createChatMessageListMachine(params: {
  getChatMessageListSliceUseCase: GetChatMessageListSliceUseCase;
  subscribeToChatMessageListUseCase: SubscribeToChatMessageListUseCase;
  createChatMessageUseCase: CreateChatMessageUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as ChatMessageListContext,
      events: {} as ChatMessageListMachineEvent,
      input: {} as ChatMessageListMachineInput,
      emitted: {} as ChatMessageListEmittedEvent,
    },
    actors: {
      loadSlice: fromPromise<
        Result<ChatMessageListSlice, Failure>,
        { chatId: string; cursor?: string }
      >(({ input }) =>
        params.getChatMessageListSliceUseCase.execute({
          chatId: input.chatId,
          limit: MESSAGE_SLICE_LIMIT,
          ...(input.cursor === undefined ? {} : { cursor: input.cursor }),
        }),
      ),
      subscribeToChatMessageList: fromCallback<
        ChatMessageListMachineEvent,
        { chatId: string }
      >(({ input, sendBack }) => {
        const controller = new AbortController();

        void (async () => {
          try {
            for await (const result of params.subscribeToChatMessageListUseCase.execute(
              {
                chatId: input.chatId,
                signal: controller.signal,
              },
            )) {
              if (result.isErr()) {
                sendBack({
                  type: 'chatMessageList.internal.streamErrored',
                  message: result.error.message,
                });
                return;
              }

              sendBack({
                type: 'chatMessageList.internal.changeReceived',
                change: result.value,
              });
            }
          } catch (error) {
            params.clientAppLogger.error(
              'Unexpected chat message list machine error during subscribeToChatMessageList.',
              error,
            );

            sendBack({
              type: 'chatMessageList.internal.streamErrored',
              message: 'An unknown error happened. Please reload the page.',
            });
          }
        })();

        return () => {
          controller.abort();
        };
      }),
      sendChatMessage: fromPromise<
        Result<ChatWriteResult, Failure>,
        { chatId: string; content: string }
      >(({ input }) =>
        params.createChatMessageUseCase.execute({
          chatId: input.chatId,
          content: input.content,
        }),
      ),
    },
  }).createMachine({
    id: 'chatMessageList',
    // The machine has two parallel regions: one for
    // pagination lifecycle and one for send lifecycle.
    // This allows sending messages while the message list is loading.
    type: 'parallel',
    invoke: {
      src: 'subscribeToChatMessageList',
      input: ({ context }) => ({
        chatId: context.chatId,
      }),
    },
    context: ({ input }) => ({
      chatId: input.chatId,
      messages: input.initialSlice?.chatMessages ?? [],
      nextCursor: input.initialSlice?.nextCursor ?? null,
      errorMessage: null,
      hasLoadedInitialSlice: input.initialSlice !== null,
    }),
    on: {
      'chatMessageList.internal.changeReceived': {
        actions: assign(({ context, event }) =>
          applyChatMessageListChange({
            context,
            change: event.change,
          }),
        ),
      },
      'chatMessageList.internal.streamErrored': {
        actions: assign(({ event }) => ({
          errorMessage: event.message,
        })),
      },
    },
    states: {
      // Pagination parent state
      pagination: {
        initial: 'bootstrapping',
        states: {
          bootstrapping: {
            always: [
              {
                guard: ({ context }) => context.hasLoadedInitialSlice,
                target: 'ready',
              },
              {
                target: 'loadingInitialSlice',
              },
            ],
          },
          loadingInitialSlice: {
            entry: assign({
              errorMessage: null,
            }),
            invoke: {
              src: 'loadSlice',
              input: ({ context }) => ({
                chatId: context.chatId,
              }),
              onDone: {
                target: 'ready',
                actions: assign(({ context, event }) =>
                  event.output.isErr()
                    ? {
                        errorMessage: event.output.error.message,
                        hasLoadedInitialSlice: true,
                      }
                    : {
                        ...appendChatMessageListSlice({
                          context,
                          slice: event.output.value,
                        }),
                        hasLoadedInitialSlice: true,
                      },
                ),
              },
              onError: {
                target: 'ready',
                actions: ({ event }) => {
                  params.clientAppLogger.error(
                    'Unexpected chat message list machine error during initial loadSlice.',
                    event.error,
                  );
                },
              },
            },
          },
          ready: {
            on: {
              'chatMessageList.loadNextSlice': {
                guard: ({ context }) => context.nextCursor !== null,
                target: 'loadingNextSlice',
              },
            },
          },
          loadingNextSlice: {
            entry: assign({
              errorMessage: null,
            }),
            invoke: {
              src: 'loadSlice',
              input: ({ context }) => ({
                chatId: context.chatId,
                cursor: context.nextCursor as string,
              }),
              onDone: {
                target: 'ready',
                actions: assign(({ context, event }) =>
                  event.output.isErr()
                    ? {
                        errorMessage: event.output.error.message,
                        hasLoadedInitialSlice: true,
                      }
                    : appendChatMessageListSlice({
                        context,
                        slice: event.output.value,
                      }),
                ),
              },
              onError: {
                target: 'ready',
                actions: ({ event }) => {
                  params.clientAppLogger.error(
                    'Unexpected chat message list machine error during loadSlice.',
                    event.error,
                  );
                },
              },
            },
          },
        },
      },
      // Send parent state
      messageCreation: {
        initial: 'ready',
        states: {
          ready: {
            on: {
              'chatMessageList.sendMessage': {
                target: 'sending',
              },
            },
          },
          sending: {
            entry: assign({
              errorMessage: null,
            }),
            invoke: {
              src: 'sendChatMessage',
              input: ({ context, event }) => {
                const sendMessageEvent =
                  event as ChatMessageListSendMessageRequested;

                return {
                  chatId: context.chatId,
                  content: sendMessageEvent.content,
                };
              },
              onDone: [
                {
                  guard: ({ event }) => event.output.isErr(),
                  target: 'ready',
                  actions: assign(({ event }) => {
                    const failure = event.output as { error: Failure };

                    return {
                      errorMessage: failure.error.message,
                    };
                  }),
                },
                {
                  target: 'ready',
                  actions: [
                    assign(({ context, event }) => {
                      const result = (
                        event.output as { value: ChatWriteResult }
                      ).value;

                      return applySentChatMessageWriteResult({
                        context,
                        result,
                      });
                    }),
                    emit(({ event }) => {
                      const result = (
                        event.output as { value: ChatWriteResult }
                      ).value;

                      return {
                        type: 'chatMessageList.chatMessageSent',
                        result,
                      };
                    }),
                  ],
                },
              ],
              onError: {
                target: 'ready',
                actions: ({ event }) => {
                  params.clientAppLogger.error(
                    'Unexpected chat message list machine error during sendChatMessage.',
                    event.error,
                  );
                },
              },
            },
          },
        },
      },
    },
  });
}

/**
 * Appends one older slice into the current message list while preserving
 * message uniqueness and chronological order.
 */
function appendChatMessageListSlice(params: {
  context: ChatMessageListContext;
  slice: ChatMessageListSlice;
}): Partial<ChatMessageListContext> {
  return {
    messages: sortChatMessages(
      mergeChatMessages({
        currentMessages: params.context.messages,
        nextMessages: params.slice.chatMessages,
      }),
    ),
    nextCursor: params.slice.nextCursor,
    errorMessage: null,
  };
}

/**
 * Applies one realtime change event when it targets the route-selected chat.
 */
function applyChatMessageListChange(params: {
  context: ChatMessageListContext;
  change: ChatMessageListChange;
}): Partial<ChatMessageListContext> {
  switch (params.change.kind) {
    case 'chatMessageInserted':
      if (params.change.chatId !== params.context.chatId) {
        return {};
      }

      return {
        messages: sortChatMessages(
          mergeChatMessages({
            currentMessages: params.context.messages,
            nextMessages: [params.change.chatMessage],
          }),
        ),
        errorMessage: null,
      };
  }
}

/**
 * Applies one successful send result to the current message list and clears
 * any stale user-facing error.
 */
function applySentChatMessageWriteResult(params: {
  context: ChatMessageListContext;
  result: ChatWriteResult;
}): Partial<ChatMessageListContext> {
  return {
    messages: sortChatMessages(
      mergeChatMessages({
        currentMessages: params.context.messages,
        nextMessages: [params.result.chatMessage],
      }),
    ),
    errorMessage: null,
  };
}

/**
 * Merges two message arrays while preserving the first occurrence of each
 * message id.
 */
function mergeChatMessages(params: {
  currentMessages: Array<ChatMessage>;
  nextMessages: Array<ChatMessage>;
}): Array<ChatMessage> {
  const messagesById = new Map<string, ChatMessage>();

  for (const chatMessage of [
    ...params.currentMessages,
    ...params.nextMessages,
  ]) {
    if (!messagesById.has(chatMessage.id)) {
      messagesById.set(chatMessage.id, chatMessage);
    }
  }

  return Array.from(messagesById.values());
}

/**
 * Sorts messages from oldest to newest to keep rendering stable.
 */
function sortChatMessages(
  chatMessages: Array<ChatMessage>,
): Array<ChatMessage> {
  return [...chatMessages].sort(
    (left, right) => left.createdAt.getTime() - right.createdAt.getTime(),
  );
}
