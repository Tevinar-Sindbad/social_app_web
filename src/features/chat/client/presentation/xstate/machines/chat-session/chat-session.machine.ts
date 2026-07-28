import 'client-only';

import type { Result } from 'neverthrow';
import { assign, emit, fromPromise, setup } from 'xstate';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { CreateChatUseCase } from '@/features/chat/client/domain/use-cases/chat/create-chat.use-case';
import type { GetChatByMembersUseCase } from '@/features/chat/client/domain/use-cases/chat/get-chat-by-members.use-case';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import type { ChatSessionContext } from './chat-session.context';
import type { ChatSessionEmittedEvent } from './chat-session.emitted-events';
import type {
  ChatSessionReceivedEvent,
  ChatSessionSendFirstMessageRequested,
} from './chat-session.received-events';

// DI token
export const CREATE_CHAT_SESSION_MACHINE = Symbol(
  'CREATE_CHAT_SESSION_MACHINE',
);
// DI type
export type CreateChatSessionMachine = () => ReturnType<
  typeof createChatSessionMachine
>;

/**
 * Creates the chat-session machine responsible for resolving or creating the
 * current chat selection.
 */
export function createChatSessionMachine(params: {
  getChatByMembersUseCase: GetChatByMembersUseCase;
  createChatUseCase: CreateChatUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as ChatSessionContext,
      events: {} as ChatSessionReceivedEvent,
      emitted: {} as ChatSessionEmittedEvent,
    },
    actors: {
      findExistingChat: fromPromise<
        Result<Chat | null, Failure>,
        { chatMembers: Array<ChatUserSummary> }
      >(({ input }) =>
        params.getChatByMembersUseCase.execute({
          memberIds: input.chatMembers.map((member) => member.id),
        }),
      ),
      createChat: fromPromise<
        Result<ChatWriteResult, Failure>,
        {
          chatMembers: Array<ChatUserSummary>;
          firstMessageContent: string;
        }
      >(({ input }) =>
        params.createChatUseCase.execute({
          memberIds: input.chatMembers.map((member) => member.id),
          firstMessageContent: input.firstMessageContent,
        }),
      ),
    },
  }).createMachine({
    id: 'chatSession',
    initial: 'ready',
    context: {
      chatId: null,
      chatMembers: [],
      errorMessage: null,
    },
    states: {
      ready: {
        on: {
          'chatSession.startPendingChat': {
            target: 'findingExistingChat',
            actions: assign(({ event }) => ({
              chatId: null,
              chatMembers: event.chatMembers,
              errorMessage: null,
            })),
          },
          'chatSession.selectChat': {
            actions: assign(({ event }) => ({
              chatId: event.chatId,
              chatMembers: event.chatMembers,
              errorMessage: null,
            })),
          },
          'chatSession.reset': {
            actions: assign({
              chatId: null,
              chatMembers: [],
              errorMessage: null,
            }),
          },
        },
      },
      findingExistingChat: {
        entry: assign({
          errorMessage: null,
        }),
        on: {
          'chatSession.startPendingChat': {
            target: 'findingExistingChat',
            reenter: true,
            actions: assign(({ event }) => ({
              chatId: null,
              chatMembers: event.chatMembers,
              errorMessage: null,
            })),
          },
          'chatSession.selectChat': {
            target: 'ready',
            actions: assign(({ event }) => ({
              chatId: event.chatId,
              chatMembers: event.chatMembers,
              errorMessage: null,
            })),
          },
          'chatSession.reset': {
            target: 'ready',
            actions: assign({
              chatId: null,
              chatMembers: [],
              errorMessage: null,
            }),
          },
        },
        invoke: {
          src: 'findExistingChat',
          input: ({ context }) => ({
            chatMembers: context.chatMembers,
          }),
          onDone: [
            {
              guard: ({ event }) => event.output.isErr(),
              target: 'ready',
              actions: assign(({ context, event }) => {
                const failure = event.output as { error: Failure };

                return {
                  chatId: null,
                  chatMembers: context.chatMembers,
                  errorMessage: failure.error.message,
                };
              }),
            },
            {
              guard: ({ event }) =>
                !event.output.isErr() && event.output.value === null,
              target: 'waitingForFirstMessage',
              actions: assign({
                chatId: null,
                errorMessage: null,
              }),
            },
            {
              target: 'ready',
              actions: [
                assign(({ event }) => {
                  const resolvedChat = (event.output as { value: Chat }).value;

                  return {
                    chatId: resolvedChat.id,
                    chatMembers: resolvedChat.members,
                    errorMessage: null,
                  };
                }),
                emit(({ event }) => {
                  const resolvedChat = (event.output as { value: Chat }).value;

                  return {
                    type: 'chatSession.chatResolved',
                    chat: resolvedChat,
                    createdChatMessage: null,
                  };
                }),
              ],
            },
          ],
          onError: {
            target: 'ready',
            actions: ({ event }) => {
              params.clientAppLogger.error(
                'Unexpected chat session machine error during findExistingChat.',
                event.error,
              );
            },
          },
        },
      },
      waitingForFirstMessage: {
        on: {
          'chatSession.sendFirstMessage': {
            target: 'creatingChat',
          },
          'chatSession.startPendingChat': {
            target: 'findingExistingChat',
            actions: assign(({ event }) => ({
              chatId: null,
              chatMembers: event.chatMembers,
              errorMessage: null,
            })),
          },
          'chatSession.selectChat': {
            target: 'ready',
            actions: assign(({ event }) => ({
              chatId: event.chatId,
              chatMembers: event.chatMembers,
              errorMessage: null,
            })),
          },
          'chatSession.reset': {
            target: 'ready',
            actions: assign({
              chatId: null,
              chatMembers: [],
              errorMessage: null,
            }),
          },
        },
      },
      creatingChat: {
        entry: assign({
          errorMessage: null,
        }),
        on: {
          'chatSession.startPendingChat': {
            target: 'findingExistingChat',
            actions: assign(({ event }) => ({
              chatId: null,
              chatMembers: event.chatMembers,
              errorMessage: null,
            })),
          },
          'chatSession.selectChat': {
            target: 'ready',
            actions: assign(({ event }) => ({
              chatId: event.chatId,
              chatMembers: event.chatMembers,
              errorMessage: null,
            })),
          },
          'chatSession.reset': {
            target: 'ready',
            actions: assign({
              chatId: null,
              chatMembers: [],
              errorMessage: null,
            }),
          },
        },
        invoke: {
          src: 'createChat',
          input: ({ context, event }) => {
            const sendFirstMessageEvent =
              event as ChatSessionSendFirstMessageRequested;

            return {
              chatMembers: context.chatMembers,
              firstMessageContent: sendFirstMessageEvent.firstMessageContent,
            };
          },
          onDone: [
            {
              guard: ({ event }) => event.output.isErr(),
              target: 'waitingForFirstMessage',
              actions: assign(({ context, event }) => {
                const failure = event.output as { error: Failure };

                return {
                  chatId: null,
                  chatMembers: context.chatMembers,
                  errorMessage: failure.error.message,
                };
              }),
            },
            {
              target: 'ready',
              actions: [
                assign(({ event }) => {
                  const createdChat = (
                    event.output as { value: ChatWriteResult }
                  ).value.chat;

                  return {
                    chatId: createdChat.id,
                    chatMembers: createdChat.members,
                    errorMessage: null,
                  };
                }),
                emit(({ event }) => {
                  const result = (event.output as { value: ChatWriteResult })
                    .value;

                  return {
                    type: 'chatSession.chatResolved',
                    chat: result.chat,
                    createdChatMessage: result.chatMessage,
                  };
                }),
              ],
            },
          ],
          onError: {
            target: 'waitingForFirstMessage',
            actions: ({ event }) => {
              params.clientAppLogger.error(
                'Unexpected chat session machine error during createChat.',
                event.error,
              );
            },
          },
        },
      },
    },
  });
}
