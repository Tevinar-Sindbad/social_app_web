import 'client-only';

import type { Result } from 'neverthrow';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import { assign, fromPromise, setup } from 'xstate';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { GetChatCandidateListSliceUseCase } from '@/features/chat/client/domain/use-cases/chat-candidate/get-chat-candidate-list-slice.use-case';
import type { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import type { ChatCandidateListReceivedEvent } from './chat-candidate-list.received-events';
import { ChatCandidateListContext } from './chat-candidate-list.context';
import { CANDIDATE_SLICE_LIMIT } from '@/features/chat/neutral/domain/chat-slice-limits';

// DI token
export const CREATE_CHAT_CANDIDATE_LIST_MACHINE = Symbol(
  'CREATE_CHAT_CANDIDATE_LIST_MACHINE',
);
// DI type
export type CreateChatCandidateListMachine = () => ReturnType<
  typeof createChatCandidateListMachine
>;

/**
 * Creates the chat-candidate-list machine responsible for paginated candidate
 * loading in the chat workspace.
 */
export function createChatCandidateListMachine(params: {
  getChatCandidateListSliceUseCase: GetChatCandidateListSliceUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as ChatCandidateListContext,
      events: {} as ChatCandidateListReceivedEvent,
    },
    actors: {
      loadSlice: fromPromise<
        Result<ChatCandidateListSlice, Failure>,
        { limit: number; cursor?: string }
      >(({ input }) =>
        params.getChatCandidateListSliceUseCase.execute(
          input.cursor === undefined
            ? {
                limit: input.limit,
              }
            : {
                limit: input.limit,
                cursor: input.cursor,
              },
        ),
      ),
    },
  }).createMachine({
    id: 'chatCandidateList',
    initial: 'ready',
    context: () => ({
      limit: CANDIDATE_SLICE_LIMIT,
      hasLoadedInitialSlice: false,
      candidates: [],
      nextCursor: null,
      errorMessage: null,
    }),
    states: {
      ready: {
        on: {
          ['chatCandidateList.loadNextSlice']: {
            guard: ({ context }) =>
              !context.hasLoadedInitialSlice || context.nextCursor !== null,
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
          input: ({ context }) =>
            !context.hasLoadedInitialSlice || context.nextCursor === null
              ? {
                  limit: CANDIDATE_SLICE_LIMIT,
                }
              : {
                  limit: CANDIDATE_SLICE_LIMIT,
                  cursor: context.nextCursor,
                },
          onDone: {
            target: 'ready',
            actions: assign(({ context, event }) =>
              event.output.isErr()
                ? {
                    errorMessage: event.output.error.message,
                  }
                : {
                    hasLoadedInitialSlice: true,
                    candidates: mergeCandidates({
                      existingCandidates: context.candidates,
                      nextCandidates: event.output.value.candidates,
                    }),
                    nextCursor: event.output.value.nextCursor,
                    errorMessage: null,
                  },
            ),
          },
          onError: {
            target: 'ready',
            actions: ({ event }) => {
              params.clientAppLogger.error(
                'Unexpected chat candidates machine error during loadSlice.',
                event.error,
              );
            },
          },
        },
      },
    },
  });
}

function mergeCandidates(params: {
  existingCandidates: Array<ChatUserSummary>;
  nextCandidates: Array<ChatUserSummary>;
}): Array<ChatUserSummary> {
  const existingCandidateIds = new Set(
    params.existingCandidates.map((existingCandidate) => existingCandidate.id),
  );

  return [
    ...params.existingCandidates,
    ...params.nextCandidates.filter(
      (nextCandidate) => !existingCandidateIds.has(nextCandidate.id),
    ),
  ];
}
