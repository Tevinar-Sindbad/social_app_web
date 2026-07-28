import 'client-only';

import { useSelector } from '@xstate/react';
import { usePostMachines } from '../../machines-react-contexts/post-machines.react-context';
import {
  isPostListLoading,
  selectPostList,
  selectPostListErrorMessage,
  selectPostListHasMore,
} from '../../machines/post-list/post-list.selectors';
import type { Post } from '@/features/post/neutral/domain/entities/post';

/**
 * Returns the post-list machine accessor:
 * - selected UI state
 * - public event senders
 */
export function usePostListMachineAccessor() {
  const { postListActorRef } = usePostMachines();

  const uiState = {
    posts: useSelector(postListActorRef, (snapshot) =>
      selectPostList(snapshot.context),
    ),
    errorMessage: useSelector(postListActorRef, (snapshot) =>
      selectPostListErrorMessage(snapshot.context),
    ),
    hasMore: useSelector(postListActorRef, (snapshot) =>
      selectPostListHasMore(snapshot.context),
    ),
    isLoading: useSelector(postListActorRef, (snapshot) =>
      isPostListLoading(snapshot.value),
    ),
  };

  const eventSenders = {
    loadNextSlice: () =>
      postListActorRef.send({
        type: 'postList.loadNextSlice',
      }),
    prependCreatedPost: (post: Post) =>
      postListActorRef.send({
        type: 'postList.prependCreatedPost',
        post,
      }),
  };

  return { uiState, eventSenders };
}
