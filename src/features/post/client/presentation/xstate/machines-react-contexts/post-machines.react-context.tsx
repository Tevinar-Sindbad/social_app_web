'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useActorRef } from '@xstate/react';
import type { ActorRefFrom } from 'xstate';
import { deserializePostListSlice } from '@/features/post/neutral/deserializers/deserialize-post-list-slice';
import type { PostListSliceDto } from '@/features/post/neutral/dto/post-list-slice-dto';
import { clientContainer } from '@/shell/client/dependencies/init-dependencies';
import {
  CREATE_CREATE_POST_MACHINE,
  type CreateCreatePostMachine,
} from '@/features/post/client/presentation/xstate/machines/create-post/create-post.machine';
import {
  CREATE_POST_LIST_MACHINE,
  type CreatePostListMachine,
} from '@/features/post/client/presentation/xstate/machines/post-list/post-list.machine';

type PostListActorRef = ActorRefFrom<ReturnType<CreatePostListMachine>>;
type CreatePostActorRef = ActorRefFrom<ReturnType<CreateCreatePostMachine>>;

type PostMachinesActorRefs = Readonly<{
  postListActorRef: PostListActorRef;
  createPostActorRef: CreatePostActorRef;
}>;

const PostMachinesReactContext = createContext<PostMachinesActorRefs | null>(
  null,
);

/**
 * Creates the persistent post machine actors for the protected home subtree
 * and exposes their actor refs through React context.
 */
export function PostMachinesProvider(props: {
  readonly children: ReactNode;
  readonly initialPostListSlice: PostListSliceDto;
}) {
  const initialPostList = deserializePostListSlice(props.initialPostListSlice);

  const postListMachine = useMemo(
    () =>
      clientContainer.resolve<CreatePostListMachine>(
        CREATE_POST_LIST_MACHINE,
      )(),
    [],
  );
  const postListActorRef = useActorRef(postListMachine, {
    input: {
      initialSlice: initialPostList,
    },
  });

  const createPostMachine = useMemo(
    () =>
      clientContainer.resolve<CreateCreatePostMachine>(
        CREATE_CREATE_POST_MACHINE,
      )(),
    [],
  );
  const createPostActorRef = useActorRef(createPostMachine);

  const postMachineActorRefs: PostMachinesActorRefs = {
    postListActorRef,
    createPostActorRef,
  };

  return (
    <PostMachinesReactContext.Provider value={postMachineActorRefs}>
      {props.children}
    </PostMachinesReactContext.Provider>
  );
}

/**
 * Reads the post machine actor refs from the nearest post provider.
 */
export function usePostMachines() {
  const context = useContext(PostMachinesReactContext);

  if (context === null) {
    throw new Error(
      'usePostMachines must be used within <PostMachinesProvider>.',
    );
  }

  return context;
}
