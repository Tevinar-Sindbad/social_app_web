import 'client-only';

import type { Result } from 'neverthrow';
import { assign, fromPromise, setup } from 'xstate';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { fallbackPostClientErrorMessage } from '@/features/post/client/domain/failures/post-failures-mapper';
import type { GetPostListSliceUseCase } from '@/features/post/client/domain/use-cases/get-post-list-slice.use-case';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import { POST_SLICE_LIMIT } from '@/features/post/neutral/domain/post-slice-limits';
import type { PostListContext } from './post-list.context';
import type { PostListReceivedEvent } from './post-list.received-events';

export const CREATE_POST_LIST_MACHINE = Symbol('CREATE_POST_LIST_MACHINE');
export type CreatePostListMachine = () => ReturnType<
  typeof createPostListMachine
>;

type PostListMachineInput = Readonly<{
  initialSlice: PostListSlice;
}>;

/**
 * Creates the post-list machine responsible for cursor-based pagination and
 * optimistic prepend after one post was created.
 */
export function createPostListMachine(params: {
  getPostListSliceUseCase: GetPostListSliceUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as PostListContext,
      events: {} as PostListReceivedEvent,
      input: {} as PostListMachineInput,
    },
    actors: {
      loadSlice: fromPromise<
        Result<PostListSlice, Failure>,
        { cursor: string }
      >(({ input }) =>
        params.getPostListSliceUseCase.execute({
          cursor: input.cursor,
          limit: POST_SLICE_LIMIT,
        }),
      ),
    },
  }).createMachine({
    id: 'postList',
    initial: 'ready',
    context: ({ input }) => ({
      posts: input.initialSlice.posts,
      nextCursor: input.initialSlice.nextCursor,
      errorMessage: null,
    }),
    on: {
      'postList.prependCreatedPost': {
        actions: assign(({ context, event }) => ({
          posts: prependPostAtTop({
            existingPosts: context.posts,
            nextPost: event.post,
          }),
          errorMessage: null,
        })),
      },
    },
    states: {
      ready: {
        on: {
          'postList.loadNextSlice': {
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
            actions: assign(({ context, event }) => {
              if (event.output.isErr()) {
                const failure = event.output as { error: Failure };

                return {
                  errorMessage: failure.error.message,
                };
              }

              const slice = event.output as { value: PostListSlice };

              return {
                posts: mergePostLists({
                  head: context.posts,
                  tail: slice.value.posts,
                }),
                nextCursor: slice.value.nextCursor,
                errorMessage: null,
              };
            }),
          },
          onError: {
            target: 'ready',
            actions: [
              assign({
                errorMessage: fallbackPostClientErrorMessage,
              }),
              ({ event }) => {
                params.clientAppLogger.error(
                  'Unexpected post list machine error during loadSlice.',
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

function mergePostLists(params: {
  head: Array<Post>;
  tail: Array<Post>;
}): Array<Post> {
  const headIds = new Set(params.head.map((post) => post.id));

  return [
    ...params.head,
    ...params.tail.filter((post) => !headIds.has(post.id)),
  ];
}

function prependPostAtTop(params: {
  existingPosts: Array<Post>;
  nextPost: Post;
}): Array<Post> {
  return [
    params.nextPost,
    ...params.existingPosts.filter((post) => post.id !== params.nextPost.id),
  ];
}
