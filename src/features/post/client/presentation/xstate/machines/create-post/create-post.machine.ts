import 'client-only';

import type { Result } from 'neverthrow';
import { assign, emit, fromPromise, setup } from 'xstate';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { fallbackPostClientErrorMessage } from '@/features/post/client/domain/failures/post-failures-mapper';
import type { CreatePostUseCase } from '@/features/post/client/domain/use-cases/create-post.use-case';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { CreatePostContext } from './create-post.context';
import type { CreatePostEmittedEvent } from './create-post.emitted-events';
import type { CreatePostReceivedEvent } from './create-post.received-events';

export const CREATE_CREATE_POST_MACHINE = Symbol('CREATE_CREATE_POST_MACHINE');
export type CreateCreatePostMachine = () => ReturnType<
  typeof createCreatePostMachine
>;

/**
 * Creates the create-post machine responsible for one create-post submission
 * lifecycle.
 */
export function createCreatePostMachine(params: {
  createPostUseCase: CreatePostUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as CreatePostContext,
      events: {} as CreatePostReceivedEvent,
      emitted: {} as CreatePostEmittedEvent,
    },
    actors: {
      createPost: fromPromise<
        Result<Post, Failure>,
        {
          image: File | null;
          title: string;
          content: string;
          topics: Array<string>;
        }
      >(({ input }) => params.createPostUseCase.execute(input)),
    },
  }).createMachine({
    id: 'createPost',
    initial: 'ready',
    context: {
      errorMessage: null,
    },
    states: {
      ready: {
        on: {
          'createPost.submit': {
            target: 'submitting',
          },
        },
      },
      submitting: {
        entry: assign({
          errorMessage: null,
        }),
        invoke: {
          src: 'createPost',
          input: ({ event }) => ({
            image: event.image,
            title: event.title,
            content: event.content,
            topics: event.topics,
          }),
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
                assign({
                  errorMessage: null,
                }),
                emit(({ event }) => {
                  const post = event.output as { value: Post };

                  return {
                    type: 'createPost.postCreated',
                    post: post.value,
                  };
                }),
              ],
            },
          ],
          onError: {
            target: 'ready',
            actions: [
              assign({
                errorMessage: fallbackPostClientErrorMessage,
              }),
              ({ event }) => {
                params.clientAppLogger.error(
                  'Unexpected create post machine error during createPost.',
                  event.error,
                );
              },
            ],
          },
        },
      },
    },
  });
}
